import { SESSION_EXPIRED } from "@/constants/constants";
import { signOut } from "next-auth/react";
import { toast } from "sonner";

let handling = false;

/** Shows a message and sends signed out users to login, once per page load. */
export function handleSessionExpired() {
  if (typeof window === "undefined" || handling) return;

  const { pathname, search } = window.location;
  if (pathname.startsWith("/login") || pathname.startsWith("/signup")) return;

  handling = true;
  toast.error(SESSION_EXPIRED, { id: "session-expired" });

  const callbackUrl = encodeURIComponent(pathname + search);
  signOut({ redirect: false })
    .catch(() => {})
    .finally(() => {
      window.location.href = `/login?callbackUrl=${callbackUrl}&expired=1`;
    });
}
