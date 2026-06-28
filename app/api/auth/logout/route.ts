import { NextResponse } from "next/server";
import { AUTH_COOKIE, ROLE_COOKIE } from "@/lib/auth";

export async function POST() {
  const response = NextResponse.json({
    success: true,
    message: "Sesión cerrada",
    data: null,
  });

  response.cookies.delete(AUTH_COOKIE);
  response.cookies.delete(ROLE_COOKIE);
  return response;
}
