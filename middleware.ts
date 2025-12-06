import { NextResponse } from "next/server";
import { jwtVerify } from "jose";

export async function middleware(req: any) {
  const token = req.cookies.get("token")?.value;
  const url = req.nextUrl.pathname;

  if (url.startsWith("/user/complete-profile")) {
    return NextResponse.next();
  }

  if (!token && (url.startsWith("/user") || url.startsWith("/admin"))) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  if (token) {
    try {
      const secret = new TextEncoder().encode(process.env.JWT_SECRET);
      const { payload } = await jwtVerify(token, secret);

      const role = payload.role?.toLowerCase();

      if (url.startsWith("/admin") && role !== "admin") {
        return NextResponse.redirect(new URL("/login", req.url));
      }

      return NextResponse.next();

    } catch (e) {
      return NextResponse.redirect(new URL("/login", req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/user/:path*", "/admin/:path*"],
};
