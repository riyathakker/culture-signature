import { CART_SYNC_DELAY_MS } from "@/constants/constants";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { toast } from "sonner";
import { Discount } from "@/types";
import { CartService } from "@/services/cart";
import { trackEvent } from "@/lib/analytics";

import { translate } from "@/lib/translate";
export type CartItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  stock: number;
  color?: string;
  colorHex?: string;
  description?: string;
};

/** Stable per-line identity: a product may appear once per selected color. */
export const cartLineKey = (id: string, color?: string) => `${id}::${color || ""}`;
const sameLine = (a: CartItem, id: string, color?: string) =>
  a.id === id && (a.color || "") === (color || "");

const pendingSyncs = new Map<string, ReturnType<typeof setTimeout>>();
const cancelSync = (key: string) => {
  clearTimeout(pendingSyncs.get(key));
  pendingSyncs.delete(key);
};

// Bag requests run one after another, so quick taps can't reach the server in the wrong order.
let lastRequest: Promise<unknown> = Promise.resolve();
const inOrder = <T>(run: () => Promise<T>): Promise<T> => {
  const next = lastRequest.then(run);
  lastRequest = next.catch(() => {});
  return next;
};

type CartStore = {
  items: CartItem[];
  isLoading: boolean;
  appliedPromo: Discount | null;
  isAuthenticated: boolean;
  setIsAuthenticated: (status: boolean) => void;
  fetchCart: (force?: boolean) => Promise<void>;
  mergeGuestCartOnLogin: () => Promise<void>;
  clearLocalCart: () => void;
  addItem: (item: CartItem) => Promise<void>;
  removeItem: (id: string, color?: string) => Promise<void>;
  updateQuantity: (id: string, quantity: number, color?: string) => Promise<void>;
  clearCart: () => Promise<void>;
  setAppliedPromo: (promo: Discount | null) => void;
  getDiscountAmount: () => number;
};

export const useCartStore = create<CartStore>()(persist((set, get) => ({
  items: [],
  isLoading: false,
  appliedPromo: null,
  isAuthenticated: false,

  setIsAuthenticated: (status: boolean) => set({ isAuthenticated: status }),

  // After sign in, move the guest bag to the account.
  mergeGuestCartOnLogin: async () => {
    const guestItems = get().items;
    for (const it of guestItems) {
      try {
        await CartService.addItem(it.id, it.quantity, it.color);
      } catch (error) {
        // Only truly out-of-stock lines reject now; the refetch reflects truth.
        console.error("Cart merge skipped a line:", error);
      }
    }
    await get().fetchCart(true);
  },

  // Local-only clear (used on logout) - never touches the server cart.
  clearLocalCart: () => set({ items: [], appliedPromo: null }),

  fetchCart: async (force = false) => {
    if (!get().isAuthenticated && !force) return;
    set({ isLoading: true });
    try {
      const items = await inOrder(() => CartService.getCart());
      set({ items });
    } catch (error) {
      console.error("Failed to fetch cart:", error);
    } finally {
      set({ isLoading: false });
    }
  },

  addItem: async (item) => {
    const state = get();
    const existingItem = state.items.find((i) => sameLine(i, item.id, item.color));
    const newQuantity = (existingItem?.quantity || 0) + item.quantity;

    // Client-side stock check
    if (newQuantity > item.stock) {
      toast.error(translate("cart.stockLimit", { count: item.stock, items: item.stock === 1 ? translate("account.orders.itemSingular") : translate("account.orders.itemPlural") }), { id: "stock-limit" });
      return;
    }

    trackEvent("add_to_cart");

    set((state) => {
      if (existingItem) {
        return {
          items: state.items.map((i) =>
            sameLine(i, item.id, item.color) ? { ...i, quantity: newQuantity } : i
          ),
        };
      }
      return { items: [...state.items, item] };
    });

    if (!get().isAuthenticated) {
      return;
    }

    try {
      await inOrder(() => CartService.addItem(item.id, item.quantity, item.color));
    } catch (error: any) {
      console.error("Failed to add to cart:", error);
      toast.error(error.message || translate("cart.addError"));
      get().fetchCart(); // Re-sync with server
    }
  },

  removeItem: async (id, color) => {
    cancelSync(cartLineKey(id, color));
    set((state) => ({
      items: state.items.filter((item) => !sameLine(item, id, color)),
    }));

    if (!get().isAuthenticated) return;

    try {
      await inOrder(() => CartService.removeItem(id, color));
    } catch (error) {
      console.error("Failed to remove from cart:", error);
      toast.error(translate("cart.updateError"));
      get().fetchCart();
    }
  },

  updateQuantity: async (id, quantity, color) => {
    if (quantity <= 0) {
      get().removeItem(id, color);
      return;
    }

    const state = get();
    const item = state.items.find((i) => sameLine(i, id, color));

    if (item && quantity > item.stock) {
      toast.error(translate("cart.stockLimit", { count: item.stock, items: item.stock === 1 ? translate("account.orders.itemSingular") : translate("account.orders.itemPlural") }), { id: "stock-limit" });
      return;
    }

    set((state) => ({
      items: state.items.map((item) =>
        sameLine(item, id, color) ? { ...item, quantity } : item
      ),
    }));

    if (!get().isAuthenticated) return;

    const key = cartLineKey(id, color);
    cancelSync(key);
    pendingSyncs.set(key, setTimeout(async () => {
      pendingSyncs.delete(key);
      const line = get().items.find((i) => sameLine(i, id, color));
      if (!line || !get().isAuthenticated) return;
      try {
        await inOrder(() => CartService.updateQuantity(id, line.quantity, color));
      } catch (error: any) {
        console.error("Failed to update quantity:", error);
        toast.error(error.message || translate("cart.updateError"));
        get().fetchCart(); // Re-sync
      }
    }, CART_SYNC_DELAY_MS));
  },

  clearCart: async () => {
    [...pendingSyncs.keys()].forEach(cancelSync);
    set({ items: [], appliedPromo: null });
    if (!get().isAuthenticated) return;

    try {
      await inOrder(() => CartService.clearCart());
    } catch (error) {
      console.error("Failed to clear cart:", error);
    }
  },

  setAppliedPromo: (promo) => set({ appliedPromo: promo }),

  getDiscountAmount: () => {
    const { items, appliedPromo } = get();
    const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0);

    if (!appliedPromo) return 0;

    if (appliedPromo.type === "PERCENTAGE") {
      return (subtotal * appliedPromo.value) / 100;
    } else {
      return Math.min(appliedPromo.value, subtotal);
    }
  },
}), {
  name: "cs-cart",
  skipHydration: true, // rehydrated after mount so the first client render matches the server HTML
  storage: createJSONStorage(() => localStorage),
  // Persist only the cart contents; auth/loading are runtime-only.
  partialize: (state) => ({ items: state.items, appliedPromo: state.appliedPromo }),
}));