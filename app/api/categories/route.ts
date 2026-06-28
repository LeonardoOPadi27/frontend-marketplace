import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { API_URL } from "@/lib/api";
import { AUTH_COOKIE } from "@/lib/auth";

export async function GET() {
  try {
    const token = (await cookies()).get(AUTH_COOKIE)?.value;
    if (!token) {
      return NextResponse.json(
        { success: false, message: "Sesión requerida", data: null },
        { status: 401 },
      );
    }

    const backendResponse = await fetch(`${API_URL}/categories`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    const result = await backendResponse.json();
    return NextResponse.json(result, { status: backendResponse.status });
  } catch {
    return NextResponse.json(
      { success: false, message: "No se pudo conectar con el backend", data: null },
      { status: 503 },
    );
  }
}
