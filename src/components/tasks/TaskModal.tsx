import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Flag, Tag, Calendar, Type, AlignLeft } from 'lucide-react';
import { Task, TaskFormData, Priority } from '../../types';
import { useTaskStore } from '../../stores/taskStore';
import { getTodayString } from '../../lib/utils';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingTask?: Task | null;
}

export default function TaskModal({ isOpen, onClose, editingTask }: TaskModalProps) {
  const { addTask, updateTask, categories } = useTaskStore();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<TaskFormData>({
    defaultValues: {
      title: '',
      description: '',
      priority: 'medium',
      categoryId: categories[0]?.id || '',
      dueDate: getTodayString(),
    },
  });

  const selectedPriority = watch('priority');

  useEffect(() => {
    if (editingTask) {
      setValue('title', editingTask.title);
      setValue('description', editingTask.description);
      setValue('priority', editingTask.priority);
      setValue('categoryId', editingTask.categoryId);
      setValue('dueDate', editingTask.dueDate || '');
    } else {
      reset({
        title: '',
        description: '',
        priority: 'medium',
        categoryId: categories[0]?.id || '',
        dueDate: getTodayString(),
      });
    }
  }, [editingTask, isOpen]);

  const onSubmit = (data: TaskFormData) => {
    if (editingTask) {
      updateTask(editingTask.id, {
        title: data.title,
        description: data.description,
        priority: data.priority,
        categoryId: data.categoryId,
        dueDate: data.dueDate || null,
      });
    } else {
      addTask({
        title: data.title,
        description: data.description,
        priority: data.priority,
        categoryId: data.categoryId,
        dueDate: data.dueDate || null,
      });
    }
    onClose();
  };

  const priorities: { value: Priority; label: string; color: string; activeColor: string }[] = [
    { value: 'low', label: 'Low', color: 'border-emerald-300 text-emerald-600', activeColor: 'bg-emerald-500 border-emerald-500 text-white' },
    { value: 'medium', label: 'Medium', color: 'border-amber-300 text-amber-600', activeColor: 'bg-amber-500 border-amber-500 text-white' },
    { value: 'high', label: 'High', color: 'border-rose-300 text-rose-600', activeColor: 'bg-rose-500 border-rose-500 text-white' },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="relative w-full max-w-lg rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-color)] shadow-soft-lg overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-[var(--border-color)]">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                {editingTask ? 'Edit Task' : 'Create New Task'}
              </h2>
              <button
                onClick={onClose}
                className="p-2 rounded-xl hover:bg-[var(--bg-tertiary)] text-[var(--text-tertiary)] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit(onSubmit)} className="p-5 space-y-5">
              {/* Title */}
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)] mb-2">
                  <Type className="w-4 h-4" />
                  Title
                </label>
                <input
                  type="text"
                  placeholder="What needs to be done?"
                  className="w-full px-4 py-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-light)] text-sm"
                  {...register('title', { required: 'Title is required' })}
                  autoFocus
                />
                {errors.title && (
                  <p className="mt-1.5 text-xs text-rose-500">{errors.title.message}</p>
                )}
              </div>

              {/* Description */}
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)] mb-2">
                  <AlignLeft className="w-4 h-4" />
                  Description
                </label>
                <textarea
                  placeholder="Add details..."
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-light)] text-sm resize-none"
                  {...register('description')}
                />
              </div>

              {/* Priority */}
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)] mb-2">
                  <Flag className="w-4 h-4" />
                  Priority
                </label>
                <div className="flex gap-2">
                  {priorities.map((p) => (
                    <button
                      key={p.value}
                      type="button"
                      onClick={() => setValue('priority', p.value)}
                      className={`flex-1 py-2.5 px-3 rounded-xl border-2 text-sm font-medium transition-all duration-200 ${
                        selectedPriority === p.value ? p.activeColor : p.color + ' bg-transparent'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Category and Date row */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)] mb-2">
                    <Tag className="w-4 h-4" />
                    Category
                  </label>
                  <select
                    className="w-full px-4 py-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-light)] text-sm"
                    {...register('categoryId')}
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.icon} {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)] mb-2">
                    <Calendar className="w-4 h-4" />
                    Due Date
                  </label>
                  <input
                    type="date"
                    className="w-full px-4 py-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-light)] text-sm"
                    {...register('dueDate')}
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-3 px-4 rounded-xl border border-[var(--border-color)] text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 px-4 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-semibold transition-all duration-200 hover:shadow-glow"
                >
                  {editingTask ? 'Save Changes' : 'Create Task'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
