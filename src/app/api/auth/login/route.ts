import { NextResponse } from "next/server";
import { getAuthCookieOptions } from "@/lib/auth/cookies";
import { hashPassword, isPasswordHashed, verifyPassword } from "@/lib/auth/password";
import { createSessionForUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { loginInputSchema } from "@/lib/validations";

export async function POST(request: Request) {
  try {
    const rawBody = (await request.json()) as Record<string, unknown>;
    const parsed = loginInputSchema.safeParse({
      email: String(rawBody.email ?? "").trim().toLowerCase(),
      password: String(rawBody.password ?? ""),
    });

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: {
        email: parsed.data.email,
      },
    });

    if (!user || !verifyPassword(parsed.data.password, user.password)) {
      return NextResponse.json({ error: "ایمیل یا رمز عبور نادرست است." }, { status: 401 });
    }

    if (!isPasswordHashed(user.password)) {
      await prisma.user.update({
        where: { id: user.id },
        data: { password: hashPassword(parsed.data.password) },
      });
    }

    const session = await createSessionForUser({
      userId: user.id,
      role: user.role === "ADMIN" ? "ADMIN" : "USER",
    });

    const response = NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      token: session.token,
      expiresAt: session.expiresAt.toISOString(),
    });

    response.cookies.set(getAuthCookieOptions(session.token, session.expiresAt));

    return response;
  } catch {
    return NextResponse.json(
      { error: "ورود انجام نشد. اتصال پایگاه داده و تنظیمات احراز هویت را بررسی کنید." },
      { status: 503 },
    );
  }
}

