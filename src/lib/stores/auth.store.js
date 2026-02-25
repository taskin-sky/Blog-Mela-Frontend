import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

const useAuthStore = create()(
  devtools((set) => ({
    token: null,
    isAuthenticated: !!localStorage.getItem('user-token'),

    setToken: (token) => {
      set({ token, isAuthenticated: true });
      localStorage.setItem('user-token', token);
    },
    clearToken: () => {
      set({ token: null, isAuthenticated: false });
      localStorage.removeItem('user-token');
    },
  }))
);

export default useAuthStore;
