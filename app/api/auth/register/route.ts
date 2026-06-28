import { NextResponse } from "next/server";
import { API_URL } from "@/lib/api";
import {
  AUTH_COOKIE,
  ROLE_COOKIE,
  authCookieOptions,
} from "@/lib/auth";
import type { ApiResponse } from "@/types/product";
import type { AuthData } from "@/types/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const backendResponse = await fetch(`${API_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    });
    const result: ApiResponse<AuthData> = await backendResponse.json();
    const response = NextResponse.json(result, {
      status: backendResponse.status,
    });

    if (backendResponse.ok && result.success) {
      response.cookies.set(AUTH_COOKIE, result.data.token, authCookieOptions);
      response.cookies.set(ROLE_COOKIE, result.data.user.role, authCookieOptions);
    }

    return response;
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "No se pudo conectar con el backend",
        data: null,
      },
      { status: 503 },
    );
  }
}
