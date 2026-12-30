import { api, toQueryString } from "./api";
import { Order } from "@/types";

export class OrderService {
  static async getAll(params?: { page?: number; limit?: number; query?: string; status?: string }): Promise<Order[] | { items: Order[]; total: number }> {
    return api<Order[] | { items: Order[]; total: number }>({
      method: "GET",
      endpoint: `/admin/orders${toQueryString(params)}`,
    });
  }

  static async updateStatus(orderId: string, status: string): Promise<Order> {
    return api<Order>({
      method: "PATCH",
      endpoint: `/admin/orders/${orderId}`,
      body: { status },
    });
  }
}
