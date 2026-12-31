import { WISHLIST_CACHE_MS } from "@/constants/constants";
import { create, type StoreApi } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { toast } from "sonner";
import { Product } from "@/types";
import { WishlistService } from "@/services/wishlist";

import { optimisticUpdate } from "@/lib/optimistic";
import { translate } from "@/lib/translate";
type WishlistItem = Product;

type WishlistStore = {
  items: WishlistItem[];
  isLoading: boolean;
  isAuthenticated: boolean;
  lastFetched: number | null;
  setIsAuthenticated: (status: boolean) => void;
  fetchWishlist: (force?: boolean) => Promise<void>;
  mergeGuestWishlistOnLogin: () => Promise<void>;
  clearLocalWishlist: () => void;
  addItem: (item: WishlistItem) => Promise<void>;
  removeItem: (id: string) => Promise<void>;
  isInWishlist: (id: string) => boolean;
  clearWishlist: () => void;
};

export const useWishlistStore = create<WishlistStore>()(persist((set, get) => ({
  items: [],
  isLoading: false,
  isAuthenticated: false,
  lastFetched: null,

  setIsAuthenticated: (status: boolean) => set({ isAuthenticated: status }),

  // After sign in, move the guest wishlist to the account.
  mergeGuestWishlistOnLogin: async () => {
    const guestItems = get().items;
    for (const it of guestItems) {
      try {
        await WishlistService.addItem(it.id);
      } catch (error) {
        console.error("Wishlist merge skipped an item:", error);
      }
    }
    await get().fetchWishlist(true);
  },

  // Local-only clear (used on logout) - never touches the server wishlist.
  clearLocalWishlist: () => set({ items: [], lastFetched: null }),

  fetchWishlist: async (force = false) => {
    const { isAuthenticated, isLoading, lastFetched } = get();
    if (!force && (!isAuthenticated || isLoading || (lastFetched && Date.now() - lastFetched < WISHLIST_CACHE_MS))) return;
    set({ isLoading: true });
    try {
      const items = await WishlistService.getWishlist();
      set({ items, lastFetched: Date.now() });
    } catch (error) {
      console.error("Failed to fetch wishlist:", error);
    } finally {
      set({ isLoading: false });
    }
  },

  addItem: (item) => saveWishlisted(item, true),

  removeItem: async (id) => {
    const item = get().items.find((i) => i.id === id);
    if (item) await saveWishlisted(item, false);
  },

  isInWishlist: (id) => get().items.some((item) => item.id === id),

  clearWishlist: () => set({ items: [] }),
}), {
  name: "cs-wishlist",
  skipHydration: true,
  storage: createJSONStorage(() => localStorage),
  // Persist only the wishlist contents; auth/loading are runtime-only.
  partialize: (state) => ({ items: state.items }),
}));

async function saveWishlisted(item: WishlistItem, wanted: boolean): Promise<void> {
  const { getState, setState }: StoreApi<WishlistStore> = useWishlistStore;
  if (getState().isInWishlist(item.id) === wanted) return;

  const show = (inList: boolean) =>
    setState((state) => {
      const others = state.items.filter((i) => i.id !== item.id);
      if (!inList) return { items: others };
      return others.length < state.items.length ? state : { items: [...others, item] };
    });

  if (!getState().isAuthenticated) return show(wanted);

  try {
    await optimisticUpdate<boolean>(`wishlist:${item.id}`, {
      read: () => getState().isInWishlist(item.id),
      write: show,
      change: () => wanted,
      send: async () => {
        await (wanted ? WishlistService.addItem(item.id) : WishlistService.removeItem(item.id));
        return wanted;
      },
    });
  } catch (error) {
    console.error("Failed to update wishlist:", error);
    toast.error(translate(wanted ? "wishlist.addError" : "wishlist.updateError"));
  }
}
