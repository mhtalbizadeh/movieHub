import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { getAuthCookieOptions } from "@/lib/auth/cookies";
import { hashPassword } from "@/lib/auth/password";
import { createSessionForUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { registerInputSchema } from "@/lib/validations";

export async function POST(request: Request) {
  try {
    const rawBody = (await request.json()) as Record<string, unknown>;
    const parsed = registerInputSchema.safeParse({
      name: String(rawBody.name ?? "").trim(),
      email: String(rawBody.email ?? "").trim().toLowerCase(),
      password: String(rawBody.password ?? ""),
    });

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    const user = await prisma.user.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email,
        password: hashPassword(parsed.data.password),
        role: "USER",
      },
    });

    const session = await createSessionForUser({
      userId: user.id,
      role: "USER",
    });

    const response = NextResponse.json(
      {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
        token: session.token,
        expiresAt: session.expiresAt.toISOString(),
      },
      { status: 201 },
    );

    response.cookies.set(getAuthCookieOptions(session.token, session.expiresAt));

    return response;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ error: "این ایمیل قبلا ثبت شده است." }, { status: 409 });
    }

    return NextResponse.json(
      { error: "ثبت‌نام انجام نشد. اتصال پایگاه داده و تنظیمات احراز هویت را بررسی کنید." },
      { status: 503 },
    );
  }
}

