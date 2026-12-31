import { create } from "zustand";
import { Category } from "@/types";
import { CategoryService } from "@/services/category";
import { optimisticRemove, optimisticUpdate } from "@/lib/optimistic";

const pendingCategories = new Map<boolean, Promise<void>>();

interface CategoryState {
  categories: Category[];
  totalCategories: number;
  isLoading: boolean;
  showingArchived: boolean;
  lastFetched: number | null;
  fetchCategories: (includeArchived?: boolean, params?: { page?: number; limit?: number; query?: string }) => Promise<void>;
  addCategory: (category: Category) => void;
  updateCategory: (category: Category) => void;
  createCategory: (name: string, image?: string | null) => Promise<Category>;
  updateCategoryById: (id: string, name: string, status: "ACTIVE" | "ARCHIVED", image?: string | null) => Promise<Category>;
  deleteCategoryById: (id: string) => Promise<void>;
}

export const useCategoryStore = create<CategoryState>((set, get) => ({
  categories: [],
  totalCategories: 0,
  isLoading: false,
  showingArchived: false,
  lastFetched: null,

  addCategory: (category) =>
    set((state) => ({
      categories: [...state.categories, category],
    })),

  updateCategory: (category) =>
    set((state) => ({
      categories: state.categories.map((c) =>
        c.id === category.id ? category : c
      ),
    })),

  createCategory: async (name: string, image?: string | null): Promise<Category> => {
    const category = await CategoryService.create(name, image);
    get().addCategory(category);
    return category;
  },

  updateCategoryById: async (id: string, name: string, status: "ACTIVE" | "ARCHIVED", image?: string | null): Promise<Category> => {
    return optimisticUpdate<Category>(`category:${id}`, {
      read: () => get().categories.find((c) => c.id === id),
      write: get().updateCategory,
      change: (category) => ({ ...category, name, status, ...(image !== undefined && { image }) }),
      send: () => CategoryService.update(id, name, status, image),
    });
  },

  deleteCategoryById: (id) =>
    optimisticRemove(
      id,
      () => get().categories,
      (categories) => set({ categories }),
      () => CategoryService.delete(id)
    ),

  fetchCategories: async (includeArchived = false, params) => {
    const state = get();

    // Invalidate cache if we need a different set of categories (active-only vs including archived)
    const needsRefetch = includeArchived !== state.showingArchived;

    if (
      !needsRefetch &&
      !params &&
      state.lastFetched &&
      Date.now() - state.lastFetched < 600000
    ) {
      return;
    }

    // Several components ask for categories on the same page; share one request.
    const pending = !params && pendingCategories.get(includeArchived);
    if (pending) return pending;

    set({ isLoading: true, showingArchived: includeArchived });
    const request = (async () => {
      try {
        const data = await CategoryService.getAll(includeArchived, params);

        if (data && typeof data === "object" && "items" in data) {
          set({
            categories: data.items,
            totalCategories: data.total,
            lastFetched: Date.now(),
          });
        } else if (Array.isArray(data)) {
          set({
            categories: data,
            totalCategories: data.length,
            lastFetched: Date.now(),
          });
        } else {
          console.error("Categories response is not recognized:", data);
          set({ categories: [], totalCategories: 0 });
        }
      } catch (error) {
        console.error("Failed to fetch categories", error);
        set({ categories: [], totalCategories: 0, lastFetched: null });
      } finally {
        set({ isLoading: false });
        if (!params) pendingCategories.delete(includeArchived);
      }
    })();
    if (!params) pendingCategories.set(includeArchived, request);
    return request;
  },
}));
