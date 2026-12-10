"use client";

import { useEffect } from "react";
import { toast } from "sonner";
import { OFFLINE_ERROR } from "@/lib/errors";

const TOAST_ID = "offline";

/** Keeps a message on screen while the browser has no connection, and removes it when it returns. */
export function NetworkStatus() {
  useEffect(() => {
    const showOffline = () =>
      toast.error(OFFLINE_ERROR, { id: TOAST_ID, duration: Infinity, closeButton: false });
    const hideOffline = () => toast.dismiss(TOAST_ID);

    if (!navigator.onLine) showOffline();
    window.addEventListener("offline", showOffline);
    window.addEventListener("online", hideOffline);
    return () => {
      window.removeEventListener("offline", showOffline);
      window.removeEventListener("online", hideOffline);
    };
  }, []);

  return null;
}
