import { create } from "zustand";
import { PushService } from "@/services/push";
import { PUSH_TOPICS_KEY } from "@/constants/constants";
import type { PushTopic } from "@/types/push";

type PushResult = "on" | "blocked" | "needs-install" | "error";

interface PushState {
  publicKey: string | null;
  topics: PushTopic[];
  load: () => Promise<void>;
  turnOn: (topic: PushTopic, productId?: string) => Promise<PushResult>;
  turnOff: (topic: PushTopic) => Promise<boolean>;
  announceProduct: (productId: string) => Promise<number>;
}

let loading: Promise<void> | null = null;

const supportsPush = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

// iPhones only allow notifications once the site is on the home screen.
const isIos = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

function readTopics(): PushTopic[] {
  if (!supportsPush() || Notification.permission !== "granted") return [];
  try {
    return JSON.parse(localStorage.getItem(PUSH_TOPICS_KEY) || "[]");
  } catch {
    return [];
  }
}

async function getSubscription(publicKey: string) {
  await navigator.serviceWorker.register("/push-sw.js");
  const { pushManager } = await navigator.serviceWorker.ready;
  const options = { userVisibleOnly: true, applicationServerKey: publicKey };
  try {
    return await pushManager.subscribe(options);
  } catch (error) {
    // Left over from an older key: replace it.
    const old = await pushManager.getSubscription();
    if (!old) throw error;
    await old.unsubscribe();
    return pushManager.subscribe(options);
  }
}

export const usePushStore = create<PushState>((set, get) => {
  const saveTopics = (topics: PushTopic[]) => {
    localStorage.setItem(PUSH_TOPICS_KEY, JSON.stringify(topics));
    set({ topics });
  };

  return {
    publicKey: null,
    topics: [],

    load: () => {
      if (!supportsPush() && !isIos()) return Promise.resolve();
      loading ??= PushService.getPublicKey()
        .then((publicKey) => set({ publicKey, topics: readTopics() }))
        .catch((error) => {
          loading = null;
          console.error("Failed to load notifications", error);
        });
      return loading;
    },

    // Call straight from a tap: browsers only show the permission box then.
    turnOn: async (topic, productId) => {
      const { publicKey, topics } = get();
      if (!publicKey) return "error";
      if (!supportsPush()) return "needs-install";
      try {
        if ((await Notification.requestPermission()) !== "granted") return "blocked";
        const subscription = await getSubscription(publicKey);
        await PushService.turnOn(subscription.toJSON(), topic, productId);
        if (topic !== "product") saveTopics([...new Set([...topics, topic])]);
        return "on";
      } catch (error) {
        console.error("Failed to turn on notifications", error);
        return "error";
      }
    },

    turnOff: async (topic) => {
      try {
        const registration = await navigator.serviceWorker.getRegistration();
        const subscription = await registration?.pushManager.getSubscription();
        if (subscription) await PushService.turnOff(subscription.endpoint, topic);
        saveTopics(get().topics.filter((other) => other !== topic));
        return true;
      } catch (error) {
        console.error("Failed to turn off notifications", error);
        return false;
      }
    },

    announceProduct: (productId) => PushService.announceProduct(productId),
  };
});
