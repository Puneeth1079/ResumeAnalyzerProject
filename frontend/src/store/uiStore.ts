import { create } from 'zustand';

interface UiState {
  sidebarOpen: boolean;
  isLoading: boolean;
  notification: { message: string; type: 'success' | 'error' | 'info' | null } | null;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  setLoading: (loading: boolean) => void;
  showNotification: (message: string, type: 'success' | 'error' | 'info') => void;
  clearNotification: () => void;
}

export const useUiStore = create<UiState>((set) => ({
  sidebarOpen: true,
  isLoading: false,
  notification: null,
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setLoading: (loading) => set({ isLoading: loading }),
  showNotification: (message, type) => set({ notification: { message, type } }),
  clearNotification: () => set({ notification: null }),
}));
