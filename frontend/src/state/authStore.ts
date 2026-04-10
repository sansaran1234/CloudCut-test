import { create } from 'zustand';
import { authService } from '../services/auth';
import { projectService } from '../services/projects';

interface AuthState {
  isAuthenticated: boolean;
  userEmail: string | null;
  userId: string | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  isAuthenticated: authService.isAuthenticated(),
  userEmail: authService.getUserEmail(),
  userId: authService.getUserId(),

  login: async (email, password) => {
    const data = await authService.login(email, password);
    localStorage.setItem('user_id', data.user_id);
    localStorage.setItem('user_email', data.email);

    const projects = await projectService.list();
    if (projects.length === 0) {
      await projectService.create('My First Project', data.user_id);
    }

    set({
      isAuthenticated: true,
      userEmail: email,
      userId: data.user_id
    });
  },

  signup: async (email, password) => {
    await authService.signup(email, password);
  },

  logout: () => {
    authService.logout();
    localStorage.removeItem('user_id');
    set({
      isAuthenticated: false,
      userEmail: null,
      userId: null
    });
  },
}));
