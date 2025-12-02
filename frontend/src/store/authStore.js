import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '../services/api';

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      
      login: async (email, password) => {
        const response = await api.post('/auth/login', { email, password });
        const { accessToken, user } = response.data.data;
        
        set({
          user,
          token: accessToken,
          isAuthenticated: true,
        });
        
        return user;
      },
      
      register: async (userData) => {
        const response = await api.post('/auth/register', userData);
        return response.data.data;
      },
      
      logout: async () => {
        try {
          await api.post('/auth/logout');
        } catch (error) {
          console.error('Logout error:', error);
        }
        
        set({
          user: null,
          token: null,
          isAuthenticated: false,
        });
      },
      
      setUser: (user) => set({ user }),
      setToken: (token) => set({ token }),
    }),
    {
      name: 'auth-storage',
    }
  )
);