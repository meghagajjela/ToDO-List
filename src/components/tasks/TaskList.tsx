import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { Task, Priority } from '../../types';
import { useTaskStore } from '../../stores/taskStore';
import TaskCard from './TaskCard';
import TaskModal from './TaskModal';
import EmptyState from '../ui/EmptyState';

interface TaskListProps {
  tasks: Task[];
  title: string;
  subtitle: string;
  emptyTitle: string;
  emptyDescription: string;
  emptyIcon: string;
}

export default function TaskList({
  tasks,
  title,
  subtitle,
  emptyTitle,
  emptyDescription,
  emptyIcon,
}: TaskListProps) {
  const { reorderTasks, searchQuery, priorityFilter } = useTaskStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  // Filter tasks
  let filteredTasks = tasks;

  if (searchQuery) {
    const query = searchQuery.toLowerCase();
    filteredTasks = filteredTasks.filter(
      (t) =>
        t.title.toLowerCase().includes(query) ||
        t.description.toLowerCase().includes(query)
    );
  }

  if (priorityFilter !== 'all') {
    filteredTasks = filteredTasks.filter((t) => t.priority === priorityFilter);
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      reorderTasks(active.id as string, over.id as string);
    }
  };

  const handleEdit = (task: Task) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingTask(null);
  };

  const completedCount = tasks.filter((t) => t.completed).length;
  const totalCount = tasks.length;

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)] mb-1">{title}</h1>
        <p className="text-sm text-[var(--text-tertiary)]">{subtitle}</p>

        {/* Progress */}
        {totalCount > 0 && (
          <div className="mt-4 flex items-center gap-4">
            <div className="flex-1 h-2 bg-[var(--bg-tertiary)] rounded-full overflow-hidden">
              <div
                className="h-full bg-[var(--accent)] rounded-full transition-all duration-500"
                style={{ width: `${(completedCount / totalCount) * 100}%` }}
              />
            </div>
            <span className="text-xs font-medium text-[var(--text-tertiary)] whitespace-nowrap">
              {completedCount}/{totalCount} done
            </span>
          </div>
        )}

        {/* Filters */}
        <div className="mt-4 flex items-center gap-2 flex-wrap">
          {(['all', 'high', 'medium', 'low'] as const).map((p) => (
            <button
              key={p}
              onClick={() => useTaskStore.getState().setPriorityFilter(p)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                priorityFilter === p
                  ? 'bg-[var(--accent)] text-white'
                  : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)]'
              }`}
            >
              {p === 'all' ? 'All' : p.charAt(0).toUpperCase() + p.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Task List */}
      {filteredTasks.length === 0 ? (
        <EmptyState
          title={searchQuery ? 'No matching tasks' : emptyTitle}
          description={searchQuery ? 'Try a different search term' : emptyDescription}
          icon={emptyIcon}
        />
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={filteredTasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
            <div className="space-y-2">
              <AnimatePresence mode="popLayout">
                {filteredTasks.map((task) => (
                  <TaskCard key={task.id} task={task} onEdit={handleEdit} />
                ))}
              </AnimatePresence>
            </div>
          </SortableContext>
        </DndContext>
      )}

      {/* Floating Add Button */}
      <button
        onClick={() => { setEditingTask(null); setModalOpen(true); }}
        className="fixed bottom-6 right-6 sm:bottom-8 sm:right-8 w-14 h-14 rounded-2xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white shadow-glow hover:shadow-lg transition-all duration-200 flex items-center justify-center text-2xl font-light z-20 hover:scale-105 active:scale-95"
      >
        +
      </button>

      {/* Modal */}
      <TaskModal isOpen={modalOpen} onClose={handleCloseModal} editingTask={editingTask} />
    </div>
  );
}
