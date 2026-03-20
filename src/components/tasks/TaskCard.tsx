import { useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Edit3, Trash2, GripVertical, AlertCircle } from 'lucide-react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Task } from '../../types';
import { useTaskStore } from '../../stores/taskStore';
import { formatDate, priorityConfig, isPastDue, cn } from '../../lib/utils';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
}

export default function TaskCard({ task, onEdit }: TaskCardProps) {
  const { toggleTask, deleteTask } = useTaskStore();
  const [deleting, setDeleting] = useState(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const priority = priorityConfig[task.priority];
  const pastDue = task.dueDate && !task.completed && isPastDue(task.dueDate);
  const category = useTaskStore((s) => s.categories.find((c) => c.id === task.categoryId));

  const handleDelete = () => {
    setDeleting(true);
    setTimeout(() => deleteTask(task.id), 200);
  };

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: deleting ? 0 : isDragging ? 0.5 : 1, y: 0, scale: deleting ? 0.95 : 1 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.2 }}
      className={cn(
        'group flex items-start gap-3 p-4 rounded-2xl border transition-all duration-200',
        'bg-[var(--bg-primary)] border-[var(--border-color)]',
        'hover:border-[var(--accent)]/30 hover:shadow-soft',
        isDragging && 'shadow-soft-lg opacity-80',
        task.completed && 'opacity-60'
      )}
    >
      {/* Drag handle */}
      <button
        {...attributes}
        {...listeners}
        className="mt-1 p-0.5 rounded opacity-0 group-hover:opacity-100 cursor-grab active:cursor-grabbing text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] transition-opacity"
      >
        <GripVertical className="w-4 h-4" />
      </button>

      {/* Checkbox */}
      <input
        type="checkbox"
        checked={task.completed}
        onChange={() => toggleTask(task.id)}
        className="task-checkbox mt-0.5"
      />

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start gap-2">
          <h3
            className={cn(
              'text-sm font-medium text-[var(--text-primary)] leading-snug',
              task.completed && 'line-through text-[var(--text-tertiary)]'
            )}
          >
            {task.title}
          </h3>
        </div>

        {task.description && (
          <p className="mt-1 text-xs text-[var(--text-tertiary)] line-clamp-2">
            {task.description}
          </p>
        )}

        {/* Badges */}
        <div className="flex flex-wrap items-center gap-2 mt-2.5">
          {/* Priority */}
          <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-lg ${priority.color}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${priority.dot}`} />
            {priority.label}
          </span>

          {/* Category */}
          {category && (
            <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-lg bg-[var(--bg-tertiary)] text-[var(--text-secondary)]">
              {category.icon} {category.name}
            </span>
          )}

          {/* Due Date */}
          {task.dueDate && (
            <span
              className={cn(
                'inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-lg',
                pastDue
                  ? 'bg-rose-100 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400'
                  : 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)]'
              )}
            >
              {pastDue ? <AlertCircle className="w-3 h-3" /> : <Calendar className="w-3 h-3" />}
              {formatDate(task.dueDate)}
            </span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => onEdit(task)}
          className="p-2 rounded-lg hover:bg-[var(--bg-tertiary)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors"
        >
          <Edit3 className="w-4 h-4" />
        </button>
        <button
          onClick={handleDelete}
          className="p-2 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-900/20 text-[var(--text-tertiary)] hover:text-rose-500 transition-colors"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
}
