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

  // Signed-in people skip these pages, except for password reset links.
  if (isLoggedIn && isAuthPath(path) && !nextUrl.searchParams.has("token")) {
    const next = nextUrl.searchParams.has("expired") ? null : nextUrl.searchParams.get("callbackUrl");
    return NextResponse.redirect(new URL(getSignedInPath(next), nextUrl));
  }

  // Send signed-out people to login first.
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
