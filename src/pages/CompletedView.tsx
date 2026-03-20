import { useTaskStore } from '../stores/taskStore';
import TaskList from '../components/tasks/TaskList';

export default function CompletedView() {
  const tasks = useTaskStore((s) => s.tasks);
  const completedTasks = tasks.filter((t) => t.completed);

  // Sort by most recently completed
  completedTasks.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

  return (
    <TaskList
      tasks={completedTasks}
      title="Completed"
      subtitle={`${completedTasks.length} task${completedTasks.length !== 1 ? 's' : ''} completed`}
      emptyTitle="No completed tasks"
      emptyDescription="Tasks you complete will appear here. Start checking off your to-do list!"
      emptyIcon="completed"
    />
  );
}
