import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/auth.config";
import { getSignedInPath, isAccountPath, isAdminPath, isAuthPath } from "@/lib/authRedirect";

const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const { nextUrl } = req;
  const path = nextUrl.pathname;

  const isLoggedIn = !!req.auth;
  const role = (req.auth?.user as any)?.role;

  const isAccountRoute = isAccountPath(path);
  const isAdminRoute = isAdminPath(path);

  // Signed-in people have no use for the sign-in pages, except to open a password-reset link.
  // After an "expired" redirect go home, not back to the page that sent them here (would loop).
  if (isLoggedIn && isAuthPath(path) && !nextUrl.searchParams.has("token")) {
    const next = nextUrl.searchParams.has("expired") ? null : nextUrl.searchParams.get("callbackUrl");
    return NextResponse.redirect(new URL(getSignedInPath(next), nextUrl));
  }

  // Auth guard: must be logged in to access /account or /admin. Send them to the
  // login page (which returns them here afterwards). If they still carry a session
  // cookie, it is an expired/invalid one, so the login page explains that.
  if ((isAccountRoute || isAdminRoute) && !isLoggedIn) {
    const hadSession = req.cookies.getAll().some((c) => c.name.endsWith("session-token"));
    const loginUrl = new URL("/login", nextUrl);
    loginUrl.searchParams.set("callbackUrl", path + nextUrl.search);
    if (hadSession) loginUrl.searchParams.set("expired", "1");
    return NextResponse.redirect(loginUrl);
  }

  // Non-admins cannot access the admin panel
  if (isAdminRoute && role !== "ADMIN") {
    return NextResponse.redirect(new URL("/", nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
