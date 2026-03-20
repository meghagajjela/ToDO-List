import { motion } from 'framer-motion';
import { ClipboardList, CalendarOff, CheckCircle, Inbox } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  icon: string;
}

const iconMap: Record<string, React.ReactNode> = {
  today: <CalendarOff className="w-16 h-16" />,
  upcoming: <ClipboardList className="w-16 h-16" />,
  completed: <CheckCircle className="w-16 h-16" />,
  all: <Inbox className="w-16 h-16" />,
};

export default function EmptyState({ title, description, icon }: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-20 text-center"
    >
      <div className="w-24 h-24 rounded-3xl bg-[var(--bg-secondary)] flex items-center justify-center text-[var(--text-tertiary)] mb-6 empty-illustration">
        {iconMap[icon] || <Inbox className="w-16 h-16" />}
      </div>
      <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-2">{title}</h3>
      <p className="text-sm text-[var(--text-tertiary)] max-w-sm leading-relaxed">{description}</p>
    </motion.div>
  );
}
