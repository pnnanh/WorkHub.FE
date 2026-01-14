/**
 * UI store
 */

import { create } from 'zustand';
import { APP_CONFIG } from '../config/app.config';

type Theme = 'light' | 'dark';

interface UiStoreState {
  theme: Theme;
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  setTheme: (theme: Theme) => void;
}

export const useUiStore = create<UiStoreState>((set) => ({
  theme: APP_CONFIG.DEFAULT_THEME,
  sidebarOpen: true,
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setTheme: (theme) => set({ theme }),
}));
