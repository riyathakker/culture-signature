import { api } from "./api";

export class NotifyService {
  /** Ask to be emailed when an out-of-stock product is available again. Signed-in users may omit the email. */
  static async whenBackInStock(productId: string, email?: string): Promise<{ ok: boolean; inStock?: boolean }> {
    return api<{ ok: boolean; inStock?: boolean }>({
      method: "POST",
      endpoint: "/notify/stock",
      body: { productId, ...(email ? { email } : {}) },
    });
  }
}
