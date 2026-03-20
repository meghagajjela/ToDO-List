import { useTaskStore } from '../stores/taskStore';
import TaskList from '../components/tasks/TaskList';

export default function AllTasksView() {
  const tasks = useTaskStore((s) => s.tasks);

  // Sort: incomplete first, then by creation date
  const sortedTasks = [...tasks].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  return (
    <TaskList
      tasks={sortedTasks}
      title="All Tasks"
      subtitle={`${tasks.length} total task${tasks.length !== 1 ? 's' : ''} • ${tasks.filter((t) => !t.completed).length} active`}
      emptyTitle="No tasks yet"
      emptyDescription="Your task list is empty. Click the + button to create your first task and get started!"
      emptyIcon="all"
    />
  );
}
