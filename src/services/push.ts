import { api } from "./api";
import type { PushTopic } from "@/types/push";

export class PushService {
  static async getPublicKey(): Promise<string | null> {
    const { publicKey } = await api<{ publicKey: string | null }>({ method: "GET", endpoint: "/notify/push" });
    return publicKey;
  }

  static async turnOn(subscription: PushSubscriptionJSON, topic: PushTopic, productId?: string): Promise<void> {
    await api({ method: "POST", endpoint: "/notify/push", body: { subscription, topic, productId } });
  }

  static async turnOff(endpoint: string, topic: PushTopic): Promise<void> {
    await api({ method: "DELETE", endpoint: "/notify/push", body: { endpoint, topic } });
  }

  static async announceProduct(productId: string): Promise<number> {
    const { sent } = await api<{ sent: number }>({ method: "POST", endpoint: `/admin/products/${productId}/notify` });
    return sent;
  }
}
