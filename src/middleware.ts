import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/lib/auth/config";

// Edge middleware for route protection. Uses the edge-safe base config only.
// NOTE: do not import @prisma/client here — it would pull the query engine into
// the Edge bundle. Role values are compared as plain strings.
const { auth } = NextAuth(authConfig);

const MANAGER_ROLES: readonly string[] = ["ADMIN", "HR"];
const CHANGE_PASSWORD_PATH = "/change-password";

export default auth((req) => {
  const { nextUrl } = req;
  const user = req.auth?.user;
  const isLoggedIn = Boolean(user);

  // Not signed in → send to sign-in, preserving intended destination.
  if (!isLoggedIn) {
    const signInUrl = new URL("/sign-in", nextUrl);
    signInUrl.searchParams.set("callbackUrl", nextUrl.pathname + nextUrl.search);
    return NextResponse.redirect(signInUrl);
  }

  const onChangePassword = nextUrl.pathname === CHANGE_PASSWORD_PATH;

  // Force the temp-password change before anything else.
  if (user!.mustChangePassword && !onChangePassword) {
    return NextResponse.redirect(new URL(CHANGE_PASSWORD_PATH, nextUrl));
  }
  // Once changed, keep them out of the forced-change screen.
  if (!user!.mustChangePassword && onChangePassword) {
    return NextResponse.redirect(new URL("/employees", nextUrl));
  }

  // Admin area is HR/Admin only.
  if (nextUrl.pathname.startsWith("/admin") && !MANAGER_ROLES.includes(user!.role)) {
    return NextResponse.redirect(new URL("/employees", nextUrl));
  }

  return NextResponse.next();
});

// Protect the authenticated app shell + the forced-change screen. Public (auth)
// routes, api, and static assets are left out.
export const config = {
  matcher: ["/employees/:path*", "/dashboard/:path*", "/profile/:path*", "/attendance/:path*", "/time-off/:path*", "/payroll/:path*", "/admin/:path*", "/settings/:path*", "/change-password"],
};
