import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '@/types';
import api from '@/lib/axios';
import { API_ENDPOINTS } from '@/lib/constants';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isLoading: boolean;
  login: (token: string, refreshToken: string, user: User) => void;
  logout: () => void;
  setUser: (user: User) => void;
  checkAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isAdmin: false,
      isLoading: false,

      login: (token: string, refreshToken: string, user: User) => {
        localStorage.setItem('auth-token', token);
        localStorage.setItem('refresh-token', refreshToken);
        set({
          user,
          token,
          isAuthenticated: true,
          isAdmin: user.role === 'ADMIN',
        });
      },

      logout: () => {
        localStorage.removeItem('auth-token');
        localStorage.removeItem('refresh-token');
        api.post(API_ENDPOINTS.LOGOUT).catch(() => void 0);
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isAdmin: false,
        });
      },

      setUser: (user: User) => {
        set({
          user,
          isAdmin: user.role === 'ADMIN',
        });
      },

      checkAuth: async () => {
        const token = localStorage.getItem('auth-token');
        if (!token) {
          get().logout();
          return;
        }

        set({ isLoading: true });
        try {
          const response = await api.get(API_ENDPOINTS.ME);
          const user = response.data.data as User;
          set({
            user,
            token,
            isAuthenticated: true,
            isAdmin: user.role === 'ADMIN',
            isLoading: false,
          });
        } catch {
          get().logout();
          set({ isLoading: false });
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
        isAdmin: state.isAdmin,
      }),
    }
  )
);
