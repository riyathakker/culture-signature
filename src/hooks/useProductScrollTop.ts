import { useEffect, useLayoutEffect, useRef } from "react";

/** Opens products at the top. Next.js can keep the old scroll; Back and Forward still return to it. */
export function useProductScrollTop(pathname: string) {
  const previousPath = useRef(pathname);
  const poppedPath = useRef<string | null>(null);

  useEffect(() => {
    const onPopState = () => { poppedPath.current = window.location.pathname; };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useLayoutEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    const isBackOrForward = poppedPath.current === pathname;
    poppedPath.current = null;
    if (pathname.startsWith("/product/") && !isBackOrForward) window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);
}
