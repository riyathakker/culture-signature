import { create } from 'zustand';
import { toast } from 'sonner';
import { Order } from '@/types';
import { OrderService } from '@/services/order';

import { translate } from "@/lib/translate";
import { showLoadError } from "@/lib/loadError";
import { optimisticUpdate } from "@/lib/optimistic";
import { request } from "@/lib/request";
interface OrderState {
  // Admin orders
  orders: Order[];
  totalOrders: number;
  isLoading: boolean;
  lastFetched: number | null;
  updateOrder: (order: Order) => void;
  fetchOrders: (force?: boolean, params?: { page?: number; limit?: number; query?: string; status?: string }) => Promise<void>;
  updateOrderStatus: (orderId: string, status: string) => Promise<void>;

  // Customer orders (own orders)
  myOrders: Order[];
  myOrdersLoading: boolean;
  lastFetchedMyOrders: number | null;
  fetchMyOrders: (force?: boolean) => Promise<void>;
  answerParcel: (orderId: string, received: boolean, token?: string) => Promise<boolean>;
}

let myOrdersPromise: Promise<void> | null = null;

export const useOrderStore = create<OrderState>((set, get) => ({
  orders: [],
  totalOrders: 0,
  isLoading: false,
  lastFetched: null,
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
      showLoadError(error);
    } finally {
      set({ isLoading: false });
    }
  },
  updateOrderStatus: async (orderId, status) => {
    try {
      await optimisticUpdate<Order>(`order:${orderId}`, {
        read: () => get().orders.find((o) => o.id === orderId),
        write: get().updateOrder,
        change: (order) => ({ ...order, status: status as Order["status"] }),
        send: () => OrderService.updateStatus(orderId, status),
      });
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
        const res = await request("/api/orders");
        if (!res.ok) throw new Error("Failed");
        const orders = await res.json();
        set({ myOrders: orders, myOrdersLoading: false, lastFetchedMyOrders: Date.now() });
      } catch (error) {
        // Background refreshes fail quietly; the orders on screen stay.
        if (!get().lastFetchedMyOrders) showLoadError(error);
        set({ myOrdersLoading: false });
      } finally {
        myOrdersPromise = null;
      }
    })();

    return myOrdersPromise;
  },

  answerParcel: async (orderId, received, token) => {
    try {
      const answer = await OrderService.answerParcel(orderId, received, token);
      set((state) => ({ myOrders: state.myOrders.map((o) => (o.id === orderId ? { ...o, ...answer } : o)) }));
      return true;
    } catch (error) {
      toast.error(error instanceof Error ? error.message : translate("parcel.saveFailed"));
      return false;
    }
  },
}));
