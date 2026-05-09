import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { forbiddenResponse, getRequestAuthSession, unauthorizedResponse } from "@/lib/auth/server";
import { prisma } from "@/lib/prisma";
import { mapFallbackMovieToDetail } from "@/lib/server-helpers";
import { movieInputSchema } from "@/lib/validations";

function average(values: number[]) {
  if (!values.length) return 0;
  return Number((values.reduce((sum, value) => sum + value, 0) / values.length).toFixed(1));
}

function parseId(idValue: string) {
  const id = Number(idValue);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function toNumberArray(values: unknown): number[] {
  if (!Array.isArray(values)) return [];
  return values
    .map((value) => Number(value))
    .filter((value) => Number.isInteger(value) && value > 0);
}

function parseMoviePayload(input: Record<string, unknown>) {
  return {
    title: String(input.title ?? "").trim(),
    description: String(input.description ?? "").trim(),
    posterUrl: String(input.posterUrl ?? "").trim(),
    releaseYear: Number(input.releaseYear),
    durationMinutes: Number(input.durationMinutes),
    country: String(input.country ?? "").trim(),
    language: String(input.language ?? "").trim(),
    director: String(input.director ?? "").trim(),
    genreIds: toNumberArray(input.genreIds),
    actorIds: toNumberArray(input.actorIds),
  };
}

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const session = await getRequestAuthSession(request);

  if (!session) {
    return unauthorizedResponse();
  }

  const { id: rawId } = await context.params;
  const movieId = parseId(rawId);

  if (!movieId) {
    return NextResponse.json({ error: "شناسه فیلم نامعتبر است." }, { status: 400 });
  }

  const userId = session.user.id;

  try {
    const movie = await prisma.movie.findUnique({
      where: { id: movieId },
      include: {
        movieGenres: {
          include: {
            genre: true,
          },
        },
        movieActors: {
          include: {
            actor: true,
          },
        },
        ratings: true,
        reviews: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
              },
            },
          },
          orderBy: {
            createdAt: "desc",
          },
        },
      },
    });

    if (!movie) {
      return NextResponse.json({ error: "فیلم موردنظر پیدا نشد." }, { status: 404 });
    }

    const genreIds = movie.movieGenres.map((item) => item.genreId);

    const similarMovies = await prisma.movie.findMany({
      where: {
        id: {
          not: movie.id,
        },
        movieGenres: {
          some: {
            genreId: {
              in: genreIds,
            },
          },
        },
      },
      include: {
        movieGenres: {
          include: {
            genre: true,
          },
        },
        ratings: true,
      },
      take: 4,
      orderBy: {
        releaseYear: "desc",
      },
    });

    const payload = {
      id: movie.id,
      title: movie.title,
      description: movie.description,
      posterUrl: movie.posterUrl,
      releaseYear: movie.releaseYear,
      durationMinutes: movie.durationMinutes,
      country: movie.country,
      language: movie.language,
      director: movie.director,
      genres: movie.movieGenres.map((item) => item.genre),
      actors: movie.movieActors.map((item) => item.actor),
      averageRating: average(movie.ratings.map((item) => item.value)),
      userRating: movie.ratings.find((item) => item.userId === userId)?.value ?? null,
      reviews: movie.reviews,
      similarMovies: similarMovies.map((item) => ({
        id: item.id,
        title: item.title,
        posterUrl: item.posterUrl,
        releaseYear: item.releaseYear,
        durationMinutes: item.durationMinutes,
        director: item.director,
        genres: item.movieGenres.map((genreRow) => genreRow.genre),
        averageRating: average(item.ratings.map((rating) => rating.value)),
      })),
    };

    return NextResponse.json({ movie: payload });
  } catch {
    const fallbackMovie = mapFallbackMovieToDetail(movieId, userId);

    if (!fallbackMovie) {
      return NextResponse.json({ error: "فیلم موردنظر پیدا نشد." }, { status: 404 });
    }

    return NextResponse.json({ movie: fallbackMovie, fallback: true });
  }
}

export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
  const session = await getRequestAuthSession(request);

  if (!session) {
    return unauthorizedResponse();
  }

  if (session.user.role !== "ADMIN") {
    return forbiddenResponse();
  }

  const { id: rawId } = await context.params;
  const movieId = parseId(rawId);

  if (!movieId) {
    return NextResponse.json({ error: "شناسه فیلم نامعتبر است." }, { status: 400 });
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const parsed = movieInputSchema.safeParse(parseMoviePayload(body));

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    const data = parsed.data;

    const updatedMovie = await prisma.movie.update({
      where: { id: movieId },
      data: {
        title: data.title,
        description: data.description,
        posterUrl: data.posterUrl,
        releaseYear: data.releaseYear,
        durationMinutes: data.durationMinutes,
        country: data.country,
        language: data.language,
        director: data.director,
        movieGenres: {
          deleteMany: {},
          create: data.genreIds.map((genreId) => ({ genreId })),
        },
        movieActors: {
          deleteMany: {},
          create: data.actorIds.map((actorId) => ({ actorId })),
        },
      },
      include: {
        movieGenres: {
          include: {
            genre: true,
          },
        },
        movieActors: {
          include: {
            actor: true,
          },
        },
      },
    });

    return NextResponse.json({ movie: updatedMovie });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return NextResponse.json({ error: "فیلم موردنظر پیدا نشد." }, { status: 404 });
    }

    return NextResponse.json(
      {
        error:
          "ویرایش فیلم انجام نشد. اتصال SQL Server و اجرای مهاجرت‌های پایگاه داده را بررسی کنید.",
      },
      { status: 503 },
    );
  }
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const session = await getRequestAuthSession(_request);

  if (!session) {
    return unauthorizedResponse();
  }

  if (session.user.role !== "ADMIN") {
    return forbiddenResponse();
  }

  const { id: rawId } = await context.params;
  const movieId = parseId(rawId);

  if (!movieId) {
    return NextResponse.json({ error: "شناسه فیلم نامعتبر است." }, { status: 400 });
  }

  try {
    await prisma.movie.delete({ where: { id: movieId } });
    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return NextResponse.json({ error: "فیلم موردنظر پیدا نشد." }, { status: 404 });
    }

    return NextResponse.json(
      {
        error:
          "حذف فیلم انجام نشد. اتصال SQL Server و وضعیت ساختار پایگاه داده را بررسی کنید.",
      },
      { status: 503 },
    );
  }
}

