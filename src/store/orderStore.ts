import { create } from 'zustand';
import { toast } from 'sonner';
import { Order } from '@/types';
import { OrderService } from '@/services/order';

import { translate } from "@/lib/translate";
interface OrderState {
  // Admin orders
  orders: Order[];
  totalOrders: number;
  isLoading: boolean;
  lastFetched: number | null;
  setLoading: (isLoading: boolean) => void;
  updateOrder: (order: Order) => void;
  fetchOrders: (force?: boolean, params?: { page?: number; limit?: number; query?: string; status?: string }) => Promise<void>;
  updateOrderStatus: (orderId: string, status: string) => Promise<void>;

  // Customer orders (own orders)
  myOrders: Order[];
  myOrdersLoading: boolean;
  lastFetchedMyOrders: number | null;
  fetchMyOrders: (force?: boolean) => Promise<void>;
}

let myOrdersPromise: Promise<void> | null = null;

export const useOrderStore = create<OrderState>((set, get) => ({
  orders: [],
  totalOrders: 0,
  isLoading: false,
  lastFetched: null,
  setLoading: (isLoading) => set({ isLoading }),
  updateOrder: (order) => set((state) => ({
    orders: state.orders.map((o) => (o.id === order.id ? order : o)),
  })),
  fetchOrders: async (force = false, params) => {
    const state = get();
    // Cache for 5 minutes unless forced (skip cache if pagination params are active)
    if (!force && !params && state.orders.length > 0 && state.lastFetched && (Date.now() - state.lastFetched < 300000)) {
      return;
    }

    set({ isLoading: true });
    try {
      const data = await OrderService.getAll(params);
      
      if (data && typeof data === "object" && "items" in data) {
        set({
          orders: data.items,
          totalOrders: data.total,
          lastFetched: Date.now(),
        });
      } else {
        const list = Array.isArray(data) ? data : [];
        set({
          orders: list,
          totalOrders: list.length,
          lastFetched: Date.now(),
        });
      }
    } catch (error) {
      console.error("Failed to fetch orders", error);
    } finally {
      set({ isLoading: false });
    }
  },
  updateOrderStatus: async (orderId, status) => {
    try {
      const updatedOrder = await OrderService.updateStatus(orderId, status);
      get().updateOrder(updatedOrder);
      toast.success(translate("admin.orders.statusUpdated", { status: status.toLowerCase() }));
    } catch (error) {
      console.error("Failed to update order status", error);
      toast.error(translate("admin.orders.statusUpdateError"));
    }
  },

  // Customer
  myOrders: [],
  myOrdersLoading: false,
  lastFetchedMyOrders: null,

  fetchMyOrders: async (force = false) => {
    const state = get();
    if (
      !force &&
      state.lastFetchedMyOrders &&
      Date.now() - state.lastFetchedMyOrders < 300000
    ) {
      return;
    }

    if (myOrdersPromise) return myOrdersPromise;

    if (!state.lastFetchedMyOrders) set({ myOrdersLoading: true });

    myOrdersPromise = (async () => {
      try {
        const res = await fetch("/api/orders");
        if (!res.ok) throw new Error("Failed");
        const orders = await res.json();
        set({ myOrders: orders, myOrdersLoading: false, lastFetchedMyOrders: Date.now() });
      } catch {
        set({ myOrdersLoading: false });
      } finally {
        myOrdersPromise = null;
      }
    })();

    return myOrdersPromise;
  },
}));
