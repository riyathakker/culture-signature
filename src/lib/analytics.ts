const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

type ClarityFn = (command: "event" | "set" | "stop", ...args: string[]) => void;
type GtagFn = (command: "event", name: string, params?: Record<string, string>) => void;
type AnalyticsWindow = Window & { clarity?: ClarityFn; gtag?: GtagFn } & Record<string, unknown>;

// Our event names to GA4's recommended ones where one exists.
const GA_EVENT_NAMES: Record<string, string> = {
  checkout_start: "begin_checkout",
  payment_started: "add_payment_info",
  order_success: "purchase",
  signup_success: "sign_up",
};

function win(): AnalyticsWindow | undefined {
  return typeof window === "undefined" ? undefined : (window as unknown as AnalyticsWindow);
}

export function trackEvent(name: string, params?: Record<string, string>) {
  win()?.clarity?.("event", name);
  win()?.gtag?.("event", GA_EVENT_NAMES[name] ?? name, params);
}

// Tags make recordings filterable, e.g. "payment_error = card declined".
export function tagSession(key: string, value: string) {
  win()?.clarity?.("set", key, value);
}

export function stopTracking() {
  win()?.clarity?.("stop");
  if (GA_ID) {
    const w = win();
    if (w) w[`ga-disable-${GA_ID}`] = true;
  }
}

export function resumeTracking() {
  const w = win();
  if (w && GA_ID) w[`ga-disable-${GA_ID}`] = false;
}
