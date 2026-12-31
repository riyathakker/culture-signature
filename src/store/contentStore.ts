import { create } from "zustand";
import { Exhibition } from "@/types";
import { API_ROUTES } from "@/constants/routes";
import { showLoadError } from "@/lib/loadError";
import { optimisticRemove } from "@/lib/optimistic";
import { request } from "@/lib/request";

interface ContentState {
  exhibitions: Exhibition[];
  isLoading: boolean;

  // Admin CRUD (exhibitions only)
  fetchExhibitions: () => Promise<void>;
  createExhibition: (data: Partial<Exhibition>) => Promise<void>;
  updateExhibition: (id: string, data: Partial<Exhibition>) => Promise<void>;
  deleteExhibition: (id: string) => Promise<void>;
}

export const useContentStore = create<ContentState>((set, get) => ({
  exhibitions: [],
  isLoading: false,

  fetchExhibitions: async () => {
    set({ isLoading: true });
    try {
      const res = await request(API_ROUTES.ADMIN.EXHIBITIONS);
      if (!res.ok) throw new Error("Failed to fetch exhibitions");
      set({ exhibitions: await res.json() });
    } catch (error) {
      showLoadError(error);
    } finally {
      set({ isLoading: false });
    }
  },

  createExhibition: async (data) => {
    const res = await request(API_ROUTES.ADMIN.EXHIBITIONS, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to create exhibition");
    const exhibition = await res.json();
    set((s) => ({ exhibitions: [exhibition, ...s.exhibitions] }));
  },

  updateExhibition: async (id, data) => {
    const res = await request(API_ROUTES.ADMIN.EXHIBITION_BY_ID(id), {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to update exhibition");
    const exhibition = await res.json();
    set((s) => ({ exhibitions: s.exhibitions.map((e) => (e.id === id ? exhibition : e)) }));
  },

  deleteExhibition: (id) =>
    optimisticRemove(
      id,
      () => get().exhibitions,
      (exhibitions) => set({ exhibitions }),
      async () => {
        const res = await request(API_ROUTES.ADMIN.EXHIBITION_BY_ID(id), { method: "DELETE" });
        if (!res.ok) throw new Error("Failed to delete exhibition");
      }
    ),
}));
