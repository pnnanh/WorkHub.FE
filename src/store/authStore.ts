/**
 * Auth store
 */

import { create } from 'zustand';
import type { User } from '../core/types/auth.types';

interface AuthStoreState {
  user: User | null;
  isAuthenticated: boolean;
  setUser: (user: User | null) => void;
  setAuthenticated: (value: boolean) => void;
  clear: () => void;
}

export const useAuthStore = create<AuthStoreState>((set) => ({
  user: null,
  isAuthenticated: false,
  setUser: (user) => set({ user }),
  setAuthenticated: (isAuthenticated) => set({ isAuthenticated }),
  clear: () => set({ user: null, isAuthenticated: false }),
}));
