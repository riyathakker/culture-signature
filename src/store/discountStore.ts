import { create } from 'zustand';
import { toast } from 'sonner';
import { Discount } from '@/types';
import { DiscountService } from '@/services/discount';

import { showLoadError } from "@/lib/loadError";
import { optimisticRemove } from "@/lib/optimistic";
import { translate } from "@/lib/translate";
interface DiscountState {
  discounts: Discount[];
  totalDiscounts: number;
  isLoading: boolean;
  lastFetched: number | null;
  fetchDiscounts: (force?: boolean, params?: { page?: number; limit?: number; query?: string }) => Promise<void>;
  deleteDiscount: (id: string) => Promise<void>;
  createDiscount: (data: any) => Promise<Discount>;
  updateDiscountById: (id: string, data: any) => Promise<Discount>;
}

export const useDiscountStore = create<DiscountState>((set, get) => ({
  discounts: [],
  totalDiscounts: 0,
  isLoading: false,
  lastFetched: null,
  fetchDiscounts: async (force = false, params) => {
    const state = get();
    // Cache for 5 minutes unless forced (skip cache if pagination params are active)
    if (!force && !params && state.discounts.length > 0 && state.lastFetched && (Date.now() - state.lastFetched < 300000)) {
      return;
    }

    set({ isLoading: true });
    try {
      const data = await DiscountService.getAll(params);
      
      if (data && typeof data === "object" && "items" in data) {
        set({
          discounts: data.items,
          totalDiscounts: data.total,
          lastFetched: Date.now(),
        });
      } else {
        const list = Array.isArray(data) ? data : [];
        set({
          discounts: list,
          totalDiscounts: list.length,
          lastFetched: Date.now(),
        });
      }
    } catch (error) {
      showLoadError(error);
    } finally {
      set({ isLoading: false });
    }
  },
  deleteDiscount: async (id: string) => {
    try {
      await optimisticRemove(
        id,
        () => get().discounts,
        (discounts) => set({ discounts }),
        () => DiscountService.delete(id)
      );
      toast.success(translate("admin.discounts.messages.deleteSuccess"));
    } catch {
      toast.error(translate("admin.discounts.messages.deleteError"));
    }
  },

  createDiscount: async (data: any): Promise<Discount> => {
    const discount = await DiscountService.create(data);
    set((state) => ({ discounts: [...state.discounts, discount] }));
    return discount;
  },

  updateDiscountById: async (id: string, data: any): Promise<Discount> => {
    const discount = await DiscountService.update(id, data);
    set((state) => ({
      discounts: state.discounts.map((d) => (d.id === id ? discount : d)),
    }));
    return discount;
  },
}));
