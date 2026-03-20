import { useTaskStore } from '../stores/taskStore';
import TaskList from '../components/tasks/TaskList';

export default function UpcomingView() {
  const tasks = useTaskStore((s) => s.tasks);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcomingTasks = tasks.filter((t) => {
    if (!t.dueDate || t.completed) return false;
    const dueDate = new Date(t.dueDate);
    dueDate.setHours(0, 0, 0, 0);
    return dueDate > today;
  });

  // Sort by due date
  upcomingTasks.sort((a, b) => {
    if (!a.dueDate || !b.dueDate) return 0;
    return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
  });

  return (
    <TaskList
      tasks={upcomingTasks}
      title="Upcoming"
      subtitle={`${upcomingTasks.length} task${upcomingTasks.length !== 1 ? 's' : ''} scheduled`}
      emptyTitle="Nothing upcoming"
      emptyDescription="You don't have any upcoming tasks scheduled. Plan ahead by adding tasks with future due dates."
      emptyIcon="upcoming"
    />
  );
}
