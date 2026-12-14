import { NextResponse } from "next/server";

export function proxy(req) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get("token");

  const protectedRoute =
    pathname.startsWith("/dashboard") || pathname.startsWith("/pos");

  if (protectedRoute && !token) {
    return NextResponse.redirect(new URL("/", req.url));
  }

  if (pathname === "/" && token) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/dashboard/:path*", "/pos/:path*"],
};
