import { SESSION_EXPIRED } from "@/constants/constants";
import { signOut } from "next-auth/react";
import { toast } from "sonner";

let handling = false;

/**
 * The server said we're no longer signed in (401). Tell the user, clear the stale
 * session, and send them to the login page, which brings them back to where they were.
 * Runs at most once per page load so a burst of failing requests doesn't spam or loop.
 */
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
