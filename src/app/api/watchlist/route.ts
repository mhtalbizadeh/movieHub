import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { getRequestAuthSession, unauthorizedResponse } from "@/lib/auth/server";
import { fallbackGenres, fallbackMovies } from "@/lib/fallback-data";
import { prisma } from "@/lib/prisma";
import { average } from "@/lib/server-helpers";
import { watchlistInputSchema } from "@/lib/validations";

const fallbackWatchlist = [
  { userId: 1, movieId: 5 },
  { userId: 2, movieId: 3 },
  { userId: 2, movieId: 9 },
  { userId: 3, movieId: 1 },
  { userId: 3, movieId: 8 },
];

export async function GET(request: Request) {
  const session = await getRequestAuthSession(request);

  if (!session) {
    return unauthorizedResponse();
  }

  const userId = session.user.id;

  try {
    const items = await prisma.watchlist.findMany({
      where: {
        userId,
      },
      include: {
        movie: {
          include: {
            movieGenres: {
              include: {
                genre: true,
              },
            },
            ratings: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const watchlist = items.map((item) => ({
      id: item.id,
      movie: {
        id: item.movie.id,
        title: item.movie.title,
        posterUrl: item.movie.posterUrl,
        releaseYear: item.movie.releaseYear,
        durationMinutes: item.movie.durationMinutes,
        director: item.movie.director,
        genres: item.movie.movieGenres.map((genreRow) => genreRow.genre),
        averageRating: average(item.movie.ratings.map((rating) => rating.value)),
      },
      createdAt: item.createdAt,
    }));

    return NextResponse.json({ watchlist });
  } catch {
    const watchlist = fallbackWatchlist
      .filter((item) => item.userId === userId)
      .map((item, index) => {
        const movie = fallbackMovies.find((row) => row.id === item.movieId);
        if (!movie) return null;

        return {
          id: index + 1,
          movie: {
            id: movie.id,
            title: movie.title,
            posterUrl: movie.posterUrl,
            releaseYear: movie.releaseYear,
            durationMinutes: movie.durationMinutes,
            director: movie.director,
            genres: movie.genreIds.map((genreId) => {
              const genre = fallbackGenres.find((item) => item.id === genreId);
              return {
                id: genreId,
                name: genre?.name ?? "نامشخص",
              };
            }),
            averageRating: average(movie.ratings),
          },
          createdAt: new Date().toISOString(),
        };
      })
      .filter(Boolean);

    return NextResponse.json({ watchlist, fallback: true });
  }
}

export async function POST(request: Request) {
  const session = await getRequestAuthSession(request);

  if (!session) {
    return unauthorizedResponse();
  }

  try {
    const rawBody = (await request.json()) as Record<string, unknown>;
    const parsed = watchlistInputSchema.safeParse({
      movieId: Number(rawBody.movieId),
    });

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    const item = await prisma.watchlist.create({
      data: {
        userId: session.user.id,
        movieId: parsed.data.movieId,
      },
    });

    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ error: "فیلم قبلا در واچ‌لیست ثبت شده است." }, { status: 409 });
    }

    return NextResponse.json(
      { error: "ذخیره واچ‌لیست انجام نشد. اتصال SQL Server و اجرای مهاجرت‌ها را بررسی کنید." },
      { status: 503 },
    );
  }
}

export async function DELETE(request: Request) {
  const session = await getRequestAuthSession(request);

  if (!session) {
    return unauthorizedResponse();
  }

  try {
    const rawBody = (await request.json()) as Record<string, unknown>;
    const parsed = watchlistInputSchema.safeParse({
      movieId: Number(rawBody.movieId),
    });

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    await prisma.watchlist.deleteMany({
      where: {
        userId: session.user.id,
        movieId: parsed.data.movieId,
      },
    });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "حذف آیتم واچ‌لیست انجام نشد. اتصال SQL Server و اجرای مهاجرت‌ها را بررسی کنید." },
      { status: 503 },
    );
  }
}

