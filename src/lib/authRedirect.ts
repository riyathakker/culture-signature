import { ROUTES } from "@/constants/routes";

const BASE = "http://local";
const AUTH_PATHS: string[] = [ROUTES.AUTH.LOGIN, ROUTES.AUTH.SIGNUP];

export const isAuthPath = (path: string) => AUTH_PATHS.includes(path);

/** Where to go once signed in. Falls back to home for other sites and for the sign-in pages themselves. */
export function getSignedInPath(callbackUrl: string | null | undefined): string {
  if (!callbackUrl?.startsWith("/")) return ROUTES.HOME;
  try {
    const { origin, pathname, search, hash } = new URL(callbackUrl, BASE);
    if (origin !== BASE || pathname.startsWith("//") || isAuthPath(pathname)) return ROUTES.HOME;
    return pathname + search + hash;
  } catch {
    return ROUTES.HOME;
  }
}
