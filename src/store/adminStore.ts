import { create } from 'zustand';
import { AdminOverview } from '@/types';
import { AdminService } from '@/services/admin';

interface AdminState {
  overview: AdminOverview | null;
  isLoading: boolean;
  lastFetched: number | null;
  fetchOverview: () => Promise<void>;
}

export const useAdminStore = create<AdminState>((set, get) => ({
  overview: null,
  isLoading: false,
  lastFetched: null,
  fetchOverview: async () => {
    const state = get();
    // Cache for 5 minutes
    if (state.overview && state.lastFetched && (Date.now() - state.lastFetched < 300000)) {
      return;
    }

    if (state.isLoading) return;
    set({ isLoading: true });
    try {
      const data = await AdminService.getOverview();
      set({ overview: data, lastFetched: Date.now() });
    } catch (error) {
      console.error("Failed to fetch overview", error);
    } finally {
      set({ isLoading: false });
    }
  },
}));
