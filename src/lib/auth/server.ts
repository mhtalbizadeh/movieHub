import { NextResponse } from "next/server";
import { extractAuthTokenFromRequestHeaders } from "./token";
import { getSessionFromToken } from "./session";

export async function getRequestAuthSession(request: Request) {
  const token = extractAuthTokenFromRequestHeaders(request.headers);

  if (!token) {
    return null;
  }

  try {
    return await getSessionFromToken(token);
  } catch {
    return null;
  }
}

export function unauthorizedResponse() {
  return NextResponse.json({ error: "برای دسترسی باید وارد حساب شوید." }, { status: 401 });
}

export function forbiddenResponse() {
  return NextResponse.json({ error: "شما مجوز دسترسی به این بخش را ندارید." }, { status: 403 });
}
