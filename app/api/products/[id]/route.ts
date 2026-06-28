import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { API_URL } from "@/lib/api";
import { AUTH_COOKIE } from "@/lib/auth";

type RouteContext = {
  params: Promise<{ id: string }>;
};

const forward = async (
  method: "GET" | "PUT" | "DELETE",
  id: string,
  body?: unknown,
) => {
  try {
    const token = (await cookies()).get(AUTH_COOKIE)?.value;
    if (!token) {
      return NextResponse.json(
        { success: false, message: "Sesión requerida", data: null },
        { status: 401 },
      );
    }

    const backendResponse = await fetch(`${API_URL}/products/${id}`, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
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
};

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  return forward("GET", id);
}

export async function PUT(request: Request, context: RouteContext) {
  const { id } = await context.params;
  return forward("PUT", id, await request.json());
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  return forward("DELETE", id);
}
