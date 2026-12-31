import { api, toQueryString } from "./api";
import { DeliveryAnswer, Order } from "@/types";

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

  static async answerParcel(orderId: string, received: boolean, token?: string): Promise<DeliveryAnswer> {
    return api<DeliveryAnswer>({
      method: "POST",
      endpoint: "/delivery-check",
      body: { orderId, received, token },
    });
  }
}
