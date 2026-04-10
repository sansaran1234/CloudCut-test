import { create } from 'zustand';
import { authService } from '../services/auth';

interface AuthState {
  isAuthenticated: boolean;
  userEmail: string | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  isAuthenticated: authService.isAuthenticated(),
  userEmail: authService.getUserEmail(),

  login: async (email, password) => {
    await authService.login(email, password);
    set({ 
      isAuthenticated: true, 
      userEmail: email 
    });
  },

  signup: async (email, password) => {
    await authService.signup(email, password);
    // Don't auto-login here usually, let them go to login page
  },

  logout: () => {
    authService.logout();
    set({ 
      isAuthenticated: false, 
      userEmail: null 
    });
  },
}));
