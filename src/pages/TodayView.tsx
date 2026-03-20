import { useTaskStore } from '../stores/taskStore';
import { useAuthStore } from '../stores/authStore';
import TaskList from '../components/tasks/TaskList';

export default function TodayView() {
  const tasks = useTaskStore((s) => s.tasks);
  const currentUser = useAuthStore((s) => s.currentUser);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const todayTasks = tasks.filter((t) => {
    if (!t.dueDate) return false;
    return new Date(t.dueDate).toDateString() === today.toDateString();
  });

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <TaskList
      tasks={todayTasks}
      title={`${greeting()}, ${currentUser?.name?.split(' ')[0] || 'there'} 👋`}
      subtitle={`You have ${todayTasks.filter((t) => !t.completed).length} task${todayTasks.filter((t) => !t.completed).length !== 1 ? 's' : ''} for today`}
      emptyTitle="No tasks for today"
      emptyDescription="You're all caught up! Add a task or enjoy your free day."
      emptyIcon="today"
    />
  );
}
