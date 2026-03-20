import { create } from 'zustand';
import { User } from '../types';
import { generateId } from '../lib/utils';

interface AuthState {
  currentUser: User | null;
  users: User[];
  login: (email: string, password: string) => { success: boolean; error?: string };
  signup: (name: string, email: string, password: string) => { success: boolean; error?: string };
  logout: () => void;
  loadSession: () => void;
}

function getStoredUsers(): User[] {
  try {
    const data = localStorage.getItem('taskflow_users');
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function saveUsers(users: User[]) {
  localStorage.setItem('taskflow_users', JSON.stringify(users));
}

function getSession(): User | null {
  try {
    const data = sessionStorage.getItem('taskflow_session');
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

function saveSession(user: User | null) {
  if (user) {
    sessionStorage.setItem('taskflow_session', JSON.stringify(user));
  } else {
    sessionStorage.removeItem('taskflow_session');
  }
}

export const useAuthStore = create<AuthState>((set, get) => ({
  currentUser: getSession(),
  users: getStoredUsers(),

  login: (email, password) => {
    const users = getStoredUsers();
    const user = users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );
    if (user) {
      saveSession(user);
      set({ currentUser: user, users });
      return { success: true };
    }
    return { success: false, error: 'Invalid email or password' };
  },

  signup: (name, email, password) => {
    const users = getStoredUsers();
    const exists = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (exists) {
      return { success: false, error: 'An account with this email already exists' };
    }
    const newUser: User = {
      id: generateId(),
      name,
      email,
      password,
      createdAt: new Date().toISOString(),
    };
    const updatedUsers = [...users, newUser];
    saveUsers(updatedUsers);
    set({ users: updatedUsers });
    return { success: true };
  },

  logout: () => {
    saveSession(null);
    set({ currentUser: null });
  },

  loadSession: () => {
    const user = getSession();
    const users = getStoredUsers();
    set({ currentUser: user, users });
  },
}));
