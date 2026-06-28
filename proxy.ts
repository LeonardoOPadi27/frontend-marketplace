import { jwtVerify } from "jose";
import { NextResponse, type NextRequest } from "next/server";
import { AUTH_COOKIE, ROLE_COOKIE } from "@/lib/auth";
import type { UserRole } from "@/types/auth";

const publicRoutes = new Set(["/login", "/register"]);

const isProtectedRoute = (pathname: string) =>
  pathname === "/" ||
  pathname.startsWith("/products/") ||
  pathname.startsWith("/admin");

const clearSession = (response: NextResponse) => {
  response.cookies.delete(AUTH_COOKIE);
  response.cookies.delete(ROLE_COOKIE);
  return response;
};

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(AUTH_COOKIE)?.value;
  const isPublic = publicRoutes.has(pathname);
  const isProtected = isProtectedRoute(pathname);

  if (!token) {
    if (!isProtected) return NextResponse.next();

    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  try {
    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error("JWT_SECRET no está configurado");

    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(secret),
    );
    const role = payload.role as UserRole | undefined;

    if (role !== "CUSTOMER" && role !== "ADMIN") {
      throw new Error("Rol no válido");
    }

    if (isPublic) {
      return NextResponse.redirect(new URL(role === "ADMIN" ? "/admin" : "/", request.url));
    }

    if (pathname.startsWith("/admin") && role !== "ADMIN") {
      return NextResponse.redirect(new URL("/", request.url));
    }

    return NextResponse.next();
  } catch {
    if (!isProtected) return clearSession(NextResponse.next());

    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return clearSession(NextResponse.redirect(loginUrl));
  }
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
