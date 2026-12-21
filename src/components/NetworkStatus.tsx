"use client";

import { OFFLINE_ERROR, OFFLINE_TOAST_ID } from "@/constants/constants";
import { useEffect } from "react";
import { toast } from "sonner";

/** Keeps a message on screen while the browser has no connection, and removes it when it returns. */
export function NetworkStatus() {
  useEffect(() => {
    const showOffline = () =>
      toast.error(OFFLINE_ERROR, { id: OFFLINE_TOAST_ID, duration: Infinity, closeButton: false });
    const hideOffline = () => toast.dismiss(OFFLINE_TOAST_ID);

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
