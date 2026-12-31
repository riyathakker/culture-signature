import { STORE_CACHE_MS } from "@/constants/constants";
import { create } from "zustand";
import { AddressService } from "@/services/address";
import { showLoadError } from "@/lib/loadError";
import { optimisticRemove, optimisticUpdate } from "@/lib/optimistic";
import { request } from "@/lib/request";

interface Address {
  id: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  isDefault: boolean;
  firstName?: string;
  lastName?: string;
  phone?: string;
}

// Only one address can be the default.
const clearOtherDefaults = (addresses: Address[], saved: Address) =>
  saved.isDefault ? addresses.map((a) => (a.id === saved.id ? a : { ...a, isDefault: false })) : addresses;

interface AddressStore {
  addresses: Address[];
  isLoading: boolean;
  lastFetched: number | null;

  fetchAddresses: () => Promise<void>;
  createAddress: (data: any) => Promise<any>;
  updateAddress: (data: any) => Promise<any>;
  deleteAddress: (id: string) => Promise<void>;
  setDefaultAddress: (address: any) => Promise<void>;
}

export const useAddressStore = create<AddressStore>((set, get) => ({
  addresses: [],
  isLoading: false,
  lastFetched: null,

  fetchAddresses: async () => {
    const { isLoading, lastFetched } = get();
    if (isLoading || (lastFetched && Date.now() - lastFetched < STORE_CACHE_MS)) return;
    set({ isLoading: true });
    try {
      const res = await request("/api/user/address");
      if (!res.ok) throw new Error("Failed to fetch addresses");
      const addresses = await res.json();
      set({ addresses, isLoading: false, lastFetched: Date.now() });
    } catch (error) {
      showLoadError(error);
      set({ isLoading: false });
    }
  },

  createAddress: async (data) => {
    const result = await AddressService.createAddress(data);
    set((s) => ({ addresses: [...clearOtherDefaults(s.addresses, result), result] }));
    return result;
  },

  updateAddress: async (data) => {
    const result = await AddressService.updateAddress(data);
    set((s) => ({ addresses: clearOtherDefaults(s.addresses, result).map((a) => (a.id === data.id ? result : a)) }));
    return result;
  },

  deleteAddress: (id) =>
    optimisticRemove(
      id,
      () => get().addresses,
      (addresses) => set({ addresses }),
      () => AddressService.deleteAddress(id)
    ),

  setDefaultAddress: async (address) => {
    await optimisticUpdate<string | null>("default-address", {
      read: () => get().addresses.find((a) => a.isDefault)?.id ?? null,
      write: (id) => set((s) => ({ addresses: s.addresses.map((a) => ({ ...a, isDefault: a.id === id })) })),
      change: () => address.id,
      send: async () => {
        await AddressService.updateAddress({ ...address, isDefault: true });
        return address.id;
      },
    });
  },
}));
