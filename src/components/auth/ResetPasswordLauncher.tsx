"use client";

import { Suspense, useEffect, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useAuthStore } from "@/store/authStore";

const MOBILE_MAX_WIDTH = 768; // same breakpoint AuthModal uses to fall back to the /login page

/**
 * The password-reset email links to `/?reset=<token>`. Strip the token from the URL
 * and show the reset form: in the sign-in dialog on desktop, on /login on mobile.
 */
function Launcher() {
  const params = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const openModal = useAuthStore((s) => s.openModal);
  const handled = useRef<string | null>(null);
  const token = params.get("reset");

  useEffect(() => {
    if (!token || handled.current === token) return;
    handled.current = token;

    if (window.innerWidth < MOBILE_MAX_WIDTH) {
      router.replace(`/login?view=reset-password&token=${encodeURIComponent(token)}`);
      return;
    }
    openModal(undefined, { view: "reset-password", resetToken: token });
    const rest = new URLSearchParams(params.toString());
    rest.delete("reset");
    router.replace(rest.size ? `${pathname}?${rest}` : pathname, { scroll: false });
  }, [token, params, pathname, router, openModal]);

  return null;
}

export function ResetPasswordLauncher() {
  return (
    <Suspense fallback={null}>
      <Launcher />
    </Suspense>
  );
}
