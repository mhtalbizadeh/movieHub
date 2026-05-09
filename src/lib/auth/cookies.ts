import { AUTH_COOKIE_NAME, AUTH_TOKEN_TTL_SECONDS } from "./constants";

export function getAuthCookieOptions(value: string, expiresAt: Date) {
  return {
    name: AUTH_COOKIE_NAME,
    value,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
    maxAge: AUTH_TOKEN_TTL_SECONDS,
  };
}

export function getAuthCookieClearOptions() {
  return {
    name: AUTH_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
    expires: new Date(0),
  };
}
