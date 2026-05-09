import { NextResponse } from "next/server";
import { getRequestAuthSession, unauthorizedResponse } from "@/lib/auth/server";
import { prisma } from "@/lib/prisma";
import { ratingInputSchema } from "@/lib/validations";

export async function POST(request: Request) {
  const session = await getRequestAuthSession(request);

  if (!session) {
    return unauthorizedResponse();
  }

  try {
    const rawBody = (await request.json()) as Record<string, unknown>;
    const parsed = ratingInputSchema.safeParse({
      movieId: Number(rawBody.movieId),
      value: Number(rawBody.value),
    });

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    const rating = await prisma.rating.upsert({
      where: {
        userId_movieId: {
          userId: session.user.id,
          movieId: parsed.data.movieId,
        },
      },
      update: {
        value: parsed.data.value,
      },
      create: {
        userId: session.user.id,
        movieId: parsed.data.movieId,
        value: parsed.data.value,
      },
    });

    return NextResponse.json({ rating }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "ثبت امتیاز انجام نشد. اتصال SQL Server و اجرای مهاجرت‌های پایگاه داده را بررسی کنید." },
      { status: 503 },
    );
  }
}

