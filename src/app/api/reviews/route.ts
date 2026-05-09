import { NextResponse } from "next/server";
import { getRequestAuthSession, unauthorizedResponse } from "@/lib/auth/server";
import { prisma } from "@/lib/prisma";
import { reviewInputSchema } from "@/lib/validations";

export async function POST(request: Request) {
  const session = await getRequestAuthSession(request);

  if (!session) {
    return unauthorizedResponse();
  }

  try {
    const rawBody = (await request.json()) as Record<string, unknown>;
    const parsed = reviewInputSchema.safeParse({
      movieId: Number(rawBody.movieId),
      content: String(rawBody.content ?? "").trim(),
    });

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    const review = await prisma.review.create({
      data: {
        userId: session.user.id,
        movieId: parsed.data.movieId,
        content: parsed.data.content,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return NextResponse.json({ review }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "ثبت نقد انجام نشد. اتصال SQL Server و اجرای مهاجرت‌های پایگاه داده را بررسی کنید." },
      { status: 503 },
    );
  }
}

