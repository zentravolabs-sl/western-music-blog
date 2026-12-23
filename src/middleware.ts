import { NextResponse, type NextRequest } from "next/server";

// Optimistic cookie check; real authorization is enforced server-side in every page/action.
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
    const has = req.cookies.get("better-auth.session_token") || req.cookies.get("__Secure-better-auth.session_token");
    if (!has) return NextResponse.redirect(new URL("/admin/login", req.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ["/admin/:path*"] };
