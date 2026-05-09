import { NextResponse } from "next/server";
import { getAuthCookieClearOptions } from "@/lib/auth/cookies";
import { revokeSessionByToken } from "@/lib/auth/session";
import { extractAuthTokenFromRequestHeaders } from "@/lib/auth/token";

export async function POST(request: Request) {
  try {
    const token = extractAuthTokenFromRequestHeaders(request.headers);

    if (token) {
      await revokeSessionByToken(token);
    }
  } catch {
    // Deliberately ignored to avoid blocking logout cookie cleanup.
  }

  const response = NextResponse.json({ success: true });
  response.cookies.set(getAuthCookieClearOptions());

  return response;
}

