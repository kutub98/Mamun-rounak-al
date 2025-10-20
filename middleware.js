import { NextResponse } from "next/server";
import { jwtVerify } from "jose";

export async function middleware(request) {
  const token = request.cookies.get("token")?.value;
  const { pathname } = request.nextUrl;

  // Public routes
  const publicRoutes = [
    "/login",
    "/register",
    "/secure-login",
    "/doctor-login",
  ];
  if (publicRoutes.some((route) => pathname.startsWith(route))) {
    return NextResponse.next();
  }

  // If no token → redirect to login
  if (!token) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  try {
    // Verify JWT
    const secret = new TextEncoder().encode(
      process.env.JWT_SECRET || "your-secret-key"
    );
    const { payload } = await jwtVerify(token, secret);
    const userRole = payload.role;

    // Match dashboard role from URL
    const match = pathname.match(/^\/dashboard\/([^\/]+)/);
    if (match) {
      const routeRole = match[1]; // e.g., admin, staff, doctor, patient

      // If userRole doesn't match routeRole → unauthorized
      if (userRole !== routeRole) {
        return NextResponse.redirect(new URL("/unauthorized", request.url));
      }
    }

    return NextResponse.next();
  } catch (error) {
    console.error("❌ Token verification failed:", error);
    const response = NextResponse.redirect(new URL("/login", request.url));
    response.cookies.set("token", "", { maxAge: 0 }); // clear invalid token
    return response;
  }
}

export const config = {
  matcher: ["/dashboard/:path*", "/api/auth/logout"],
};
