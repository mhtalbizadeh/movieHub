import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import type { UserRole } from "@/types";
import { AUTH_COOKIE_NAME } from "./constants";

type AuthTokenPayload = {
  sid: string;
  sub: number;
  role: UserRole;
  iat: number;
  exp: number;
};

type AuthTokenInput = {
  sid: string;
  sub: number;
  role: UserRole;
  iat: number;
  exp: number;
};

const TOKEN_HEADER = { alg: "HS256", typ: "JWT" };

function getTokenSecret() {
  const secret = process.env.AUTH_TOKEN_SECRET;

  if (secret) {
    return secret;
  }

  if (process.env.NODE_ENV !== "production") {
    return "moviehub-dev-auth-secret-change-me";
  }

  throw new Error("AUTH_TOKEN_SECRET is required in production.");
}

function toBase64Url(value: string | Buffer) {
  const buffer = typeof value === "string" ? Buffer.from(value, "utf8") : value;
  return buffer.toString("base64url");
}

function fromBase64Url(value: string) {
  return Buffer.from(value, "base64url").toString("utf8");
}

function signParts(header: string, payload: string) {
  return createHmac("sha256", getTokenSecret())
    .update(`${header}.${payload}`)
    .digest("base64url");
}

export function hashAuthToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function createAuthToken(input: AuthTokenInput) {
  const headerPart = toBase64Url(JSON.stringify(TOKEN_HEADER));
  const payloadPart = toBase64Url(JSON.stringify(input));
  const signaturePart = signParts(headerPart, payloadPart);

  return `${headerPart}.${payloadPart}.${signaturePart}`;
}

export function isAuthTokenExpired(payload: AuthTokenPayload) {
  const nowInSeconds = Math.floor(Date.now() / 1000);
  return payload.exp <= nowInSeconds;
}

function parseAuthTokenPayload(payloadPart: string): AuthTokenPayload | null {
  try {
    const rawPayload = JSON.parse(fromBase64Url(payloadPart)) as Partial<AuthTokenPayload>;

    if (
      !rawPayload ||
      typeof rawPayload.sid !== "string" ||
      typeof rawPayload.sub !== "number" ||
      typeof rawPayload.iat !== "number" ||
      typeof rawPayload.exp !== "number" ||
      (rawPayload.role !== "USER" && rawPayload.role !== "ADMIN")
    ) {
      return null;
    }

    return {
      sid: rawPayload.sid,
      sub: rawPayload.sub,
      role: rawPayload.role,
      iat: rawPayload.iat,
      exp: rawPayload.exp,
    };
  } catch {
    return null;
  }
}

export function verifyAuthToken(token: string): AuthTokenPayload | null {
  const parts = token.split(".");

  if (parts.length !== 3) {
    return null;
  }

  const [headerPart, payloadPart, signaturePart] = parts;
  const expectedSignature = signParts(headerPart, payloadPart);

  const expectedBuffer = Buffer.from(expectedSignature);
  const incomingBuffer = Buffer.from(signaturePart);

  if (expectedBuffer.length !== incomingBuffer.length) {
    return null;
  }

  if (!timingSafeEqual(expectedBuffer, incomingBuffer)) {
    return null;
  }

  const payload = parseAuthTokenPayload(payloadPart);

  if (!payload || isAuthTokenExpired(payload)) {
    return null;
  }

  return payload;
}

function getAuthTokenFromCookieHeader(cookieHeader: string | null) {
  if (!cookieHeader) {
    return null;
  }

  const cookiePairs = cookieHeader.split(";");

  for (const pair of cookiePairs) {
    const [namePart, ...valueParts] = pair.trim().split("=");
    if (!namePart || valueParts.length === 0) {
      continue;
    }

    if (namePart === AUTH_COOKIE_NAME) {
      return decodeURIComponent(valueParts.join("="));
    }
  }

  return null;
}

function getBearerToken(authorizationHeader: string | null) {
  if (!authorizationHeader) {
    return null;
  }

  const [type, token] = authorizationHeader.split(" ");

  if (type?.toLowerCase() !== "bearer" || !token) {
    return null;
  }

  return token.trim() || null;
}

export function extractAuthTokenFromRequestHeaders(headers: Headers) {
  const bearerToken = getBearerToken(headers.get("authorization"));

  if (bearerToken) {
    return bearerToken;
  }

  return getAuthTokenFromCookieHeader(headers.get("cookie"));
}

export type { AuthTokenPayload };
