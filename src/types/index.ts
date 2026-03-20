export type Priority = 'low' | 'medium' | 'high';

export type Category = {
  id: string;
  name: string;
  color: string;
  icon: string;
};

export type Task = {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  categoryId: string;
  dueDate: string | null;
  completed: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
};

export type User = {
  id: string;
  name: string;
  email: string;
  password: string;
  createdAt: string;
};

export type TaskView = 'today' | 'upcoming' | 'completed' | 'all';

export type TaskFormData = {
  title: string;
  description: string;
  priority: Priority;
  categoryId: string;
  dueDate: string;
};

export type LoginFormData = {
  email: string;
  password: string;
};

export type SignupFormData = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
};

export type ForgotPasswordFormData = {
  email: string;
};
