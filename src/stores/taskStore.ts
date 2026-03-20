import { create } from 'zustand';
import { Task, Category, Priority } from '../types';
import { generateId, defaultCategories } from '../lib/utils';

interface TaskState {
  tasks: Task[];
  categories: Category[];
  searchQuery: string;
  priorityFilter: Priority | 'all';
  addTask: (data: { title: string; description: string; priority: Priority; categoryId: string; dueDate: string | null }) => void;
  updateTask: (id: string, data: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleTask: (id: string) => void;
  reorderTasks: (activeId: string, overId: string) => void;
  addCategory: (name: string, color: string, icon: string) => void;
  deleteCategory: (id: string) => void;
  setSearchQuery: (query: string) => void;
  setPriorityFilter: (priority: Priority | 'all') => void;
  loadTasks: () => void;
}

function getStoredTasks(): Task[] {
  try {
    const data = localStorage.getItem('taskflow_tasks');
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function saveTasks(tasks: Task[]) {
  localStorage.setItem('taskflow_tasks', JSON.stringify(tasks));
}

function getStoredCategories(): Category[] {
  try {
    const data = localStorage.getItem('taskflow_categories');
    return data ? JSON.parse(data) : defaultCategories;
  } catch {
    return defaultCategories;
  }
}

function saveCategories(categories: Category[]) {
  localStorage.setItem('taskflow_categories', JSON.stringify(categories));
}

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: getStoredTasks(),
  categories: getStoredCategories(),
  searchQuery: '',
  priorityFilter: 'all',

  addTask: (data) => {
    const tasks = get().tasks;
    const newTask: Task = {
      id: generateId(),
      title: data.title,
      description: data.description,
      priority: data.priority,
      categoryId: data.categoryId,
      dueDate: data.dueDate,
      completed: false,
      order: tasks.length,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const updatedTasks = [newTask, ...tasks];
    saveTasks(updatedTasks);
    set({ tasks: updatedTasks });
  },

  updateTask: (id, data) => {
    const tasks = get().tasks.map((t) =>
      t.id === id ? { ...t, ...data, updatedAt: new Date().toISOString() } : t
    );
    saveTasks(tasks);
    set({ tasks });
  },

  deleteTask: (id) => {
    const tasks = get().tasks.filter((t) => t.id !== id);
    saveTasks(tasks);
    set({ tasks });
  },

  toggleTask: (id) => {
    const tasks = get().tasks.map((t) =>
      t.id === id ? { ...t, completed: !t.completed, updatedAt: new Date().toISOString() } : t
    );
    saveTasks(tasks);
    set({ tasks });
  },

  reorderTasks: (activeId, overId) => {
    const tasks = [...get().tasks];
    const activeIdx = tasks.findIndex((t) => t.id === activeId);
    const overIdx = tasks.findIndex((t) => t.id === overId);
    if (activeIdx === -1 || overIdx === -1) return;

    const [removed] = tasks.splice(activeIdx, 1);
    tasks.splice(overIdx, 0, removed);
    const reordered = tasks.map((t, i) => ({ ...t, order: i }));
    saveTasks(reordered);
    set({ tasks: reordered });
  },

  addCategory: (name, color, icon) => {
    const categories = [...get().categories, { id: generateId(), name, color, icon }];
    saveCategories(categories);
    set({ categories });
  },

  deleteCategory: (id) => {
    const categories = get().categories.filter((c) => c.id !== id);
    saveCategories(categories);
    set({ categories });
  },

  setSearchQuery: (query) => set({ searchQuery: query }),
  setPriorityFilter: (priority) => set({ priorityFilter: priority }),

  loadTasks: () => {
    set({ tasks: getStoredTasks(), categories: getStoredCategories() });
  },
}));
