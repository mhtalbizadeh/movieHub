import { NextResponse } from "next/server";
import { getRequestAuthSession } from "@/lib/auth/server";

export async function GET(request: Request) {
  try {
    const session = await getRequestAuthSession(request);

    if (!session) {
      return NextResponse.json({
        authenticated: false,
        user: null,
      });
    }

    return NextResponse.json({
      authenticated: true,
      user: session.user,
      expiresAt: session.expiresAt.toISOString(),
    });
  } catch {
    return NextResponse.json({ authenticated: false, user: null });
  }
}

