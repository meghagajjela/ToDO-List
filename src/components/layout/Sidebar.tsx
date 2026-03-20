import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CalendarDays,
  CalendarClock,
  CheckCircle2,
  ListTodo,
  ChevronLeft,
  Plus,
  Tag,
  X,
} from 'lucide-react';
import { useTaskStore } from '../../stores/taskStore';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const navItems = [
  { to: '/dashboard/today', icon: CalendarDays, label: 'Today', color: 'text-blue-500' },
  { to: '/dashboard/upcoming', icon: CalendarClock, label: 'Upcoming', color: 'text-orange-500' },
  { to: '/dashboard/completed', icon: CheckCircle2, label: 'Completed', color: 'text-emerald-500' },
  { to: '/dashboard/all', icon: ListTodo, label: 'All Tasks', color: 'text-purple-500' },
];

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const categories = useTaskStore((s) => s.categories);
  const tasks = useTaskStore((s) => s.tasks);
  const location = useLocation();

  const getTaskCount = (view: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    switch (view) {
      case '/dashboard/today':
      case '/dashboard':
        return tasks.filter((t) => {
          if (!t.dueDate || t.completed) return false;
          return new Date(t.dueDate).toDateString() === today.toDateString();
        }).length;
      case '/dashboard/upcoming':
        return tasks.filter((t) => {
          if (!t.dueDate || t.completed) return false;
          return new Date(t.dueDate) > today;
        }).length;
      case '/dashboard/completed':
        return tasks.filter((t) => t.completed).length;
      case '/dashboard/all':
        return tasks.filter((t) => !t.completed).length;
      default:
        return 0;
    }
  };

  return (
    <>
      {/* Mobile overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="lg:hidden fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
            onClick={onClose}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        className={`fixed lg:sticky top-0 left-0 h-screen z-50 lg:z-auto flex flex-col
          w-[280px] bg-[var(--bg-secondary)] border-r border-[var(--border-color)]
          transition-transform duration-300 lg:translate-x-0
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        {/* Header */}
        <div className="p-5 flex items-center justify-between border-b border-[var(--border-color)]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 auth-gradient rounded-lg flex items-center justify-center">
              <ListTodo className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-bold text-[var(--text-primary)]">TaskFlow</span>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden p-2 rounded-lg hover:bg-[var(--bg-tertiary)] text-[var(--text-tertiary)] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-4 space-y-1">
          <p className="text-xs font-semibold text-[var(--text-tertiary)] uppercase tracking-wider px-3 mb-3">
            Views
          </p>
          {navItems.map((item) => {
            const isActive =
              location.pathname === item.to ||
              (item.to === '/dashboard/today' && location.pathname === '/dashboard');
            const count = getTaskCount(item.to);

            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => window.innerWidth < 1024 && onClose()}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200
                  ${
                    isActive
                      ? 'bg-[var(--accent-light)] text-[var(--accent)] dark:bg-[var(--accent-light)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] hover:text-[var(--text-primary)]'
                  }`}
              >
                <item.icon className={`w-5 h-5 ${isActive ? 'text-[var(--accent)]' : item.color}`} />
                <span className="flex-1">{item.label}</span>
                {count > 0 && (
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                      isActive
                        ? 'bg-[var(--accent)] text-white'
                        : 'bg-[var(--bg-tertiary)] text-[var(--text-tertiary)]'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </NavLink>
            );
          })}

          {/* Categories */}
          <div className="mt-8">
            <p className="text-xs font-semibold text-[var(--text-tertiary)] uppercase tracking-wider px-3 mb-3">
              Categories
            </p>
            <div className="space-y-1">
              {categories.map((cat) => {
                const count = tasks.filter((t) => t.categoryId === cat.id && !t.completed).length;
                return (
                  <div
                    key={cat.id}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] transition-colors cursor-default"
                  >
                    <span className="text-lg">{cat.icon}</span>
                    <span className="flex-1 font-medium">{cat.name}</span>
                    {count > 0 && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-[var(--bg-tertiary)] text-[var(--text-tertiary)] font-semibold">
                        {count}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-[var(--border-color)]">
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="flex-1">
              <div className="text-xs text-[var(--text-tertiary)]">
                {tasks.filter((t) => t.completed).length} of {tasks.length} tasks completed
              </div>
              <div className="mt-1.5 h-1.5 bg-[var(--bg-tertiary)] rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-[var(--accent)] rounded-full"
                  initial={{ width: 0 }}
                  animate={{
                    width: tasks.length > 0
                      ? `${(tasks.filter((t) => t.completed).length / tasks.length) * 100}%`
                      : '0%',
                  }}
                  transition={{ duration: 0.5, ease: 'easeOut' }}
                />
              </div>
            </div>
          </div>
        </div>
      </motion.aside>
    </>
  );
}
