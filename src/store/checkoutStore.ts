import { INITIAL_SHIPPING_ADDRESS } from "@/constants/constants";
import { create } from "zustand";
import type { ShippingAddress } from "@/types";

interface CheckoutStore {
  shippingAddress: ShippingAddress;
  setShippingAddress: (address: Partial<ShippingAddress>) => void;
  /** Set once the customer tries to pay with an incomplete address. */
  showShippingErrors: boolean;
  setShowShippingErrors: (show: boolean) => void;
  resetCheckout: () => void;
}

export const useCheckoutStore = create<CheckoutStore>((set) => ({
  shippingAddress: INITIAL_SHIPPING_ADDRESS,
  setShippingAddress: (address) =>
    set((state) => ({
      shippingAddress: { ...state.shippingAddress, ...address },
    })),
  showShippingErrors: false,
  setShowShippingErrors: (show) => set({ showShippingErrors: show }),
  resetCheckout: () => set({ shippingAddress: INITIAL_SHIPPING_ADDRESS, showShippingErrors: false }),
}));
