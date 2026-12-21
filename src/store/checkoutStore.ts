import { INITIAL_SHIPPING_ADDRESS } from "@/constants/constants";
import { create } from "zustand";
import type { ShippingAddress } from "@/types";

interface CheckoutStore {
  shippingAddress: ShippingAddress;
  setShippingAddress: (address: Partial<ShippingAddress>) => void;
  resetCheckout: () => void;
}

export const useCheckoutStore = create<CheckoutStore>((set) => ({
  shippingAddress: INITIAL_SHIPPING_ADDRESS,
  setShippingAddress: (address) =>
    set((state) => ({
      shippingAddress: { ...state.shippingAddress, ...address },
    })),
  resetCheckout: () => set({ shippingAddress: INITIAL_SHIPPING_ADDRESS }),
}));
