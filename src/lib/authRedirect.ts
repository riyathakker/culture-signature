import { ROUTES } from "@/constants/routes";

const BASE = "http://local";
const AUTH_PATHS: string[] = [ROUTES.AUTH.LOGIN, ROUTES.AUTH.SIGNUP];

export const isAuthPath = (path: string) => AUTH_PATHS.includes(path);

export const isAccountPath = (path: string) => path.startsWith(ROUTES.ACCOUNT.DASHBOARD);
export const isAdminPath = (path: string) => path.startsWith(ROUTES.ADMIN.DASHBOARD);

/** Where "Back" on the sign-in pages goes; pages that need a sign-in would only return here. */
export function getAuthBackPath(signedInPath: string): string {
  if (isAccountPath(signedInPath) || isAdminPath(signedInPath)) return ROUTES.HOME;
  return signedInPath.startsWith(ROUTES.CHECKOUT) ? ROUTES.SHOPPING_BAG : signedInPath;
}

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
