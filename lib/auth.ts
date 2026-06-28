export const AUTH_COOKIE = "auth_token";
export const ROLE_COOKIE = "user_role";
export const SESSION_MAX_AGE = 60 * 60 * 8;

export const authCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: SESSION_MAX_AGE,
};
