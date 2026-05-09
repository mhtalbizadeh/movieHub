import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { forbiddenResponse, getRequestAuthSession, unauthorizedResponse } from "@/lib/auth/server";
import { prisma } from "@/lib/prisma";
import {
  fallbackStats,
  mapFallbackMoviesToCards,
  mapFallbackOptions,
  sortMovies,
} from "@/lib/server-helpers";
import { movieInputSchema } from "@/lib/validations";

function average(values: number[]) {
  if (!values.length) return 0;
  return Number((values.reduce((sum, value) => sum + value, 0) / values.length).toFixed(1));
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

export async function GET(request: Request) {
  const session = await getRequestAuthSession(request);

  if (!session) {
    return unauthorizedResponse();
  }

  const { searchParams } = new URL(request.url);
  const search = (searchParams.get("search") ?? "").trim();
  const genreId = Number(searchParams.get("genreId"));
  const year = Number(searchParams.get("year"));
  const sort = searchParams.get("sort") ?? "newest";
  const take = Number(searchParams.get("take") ?? 24);
  const shouldReturnOptions = searchParams.get("options") === "1";
  const shouldReturnStats = searchParams.get("stats") === "1";

  if (shouldReturnStats) {
    if (session.user.role !== "ADMIN") {
      return forbiddenResponse();
    }

    try {
      const [totalMovies, totalUsers, totalReviews, totalRatings] = await prisma.$transaction([
        prisma.movie.count(),
        prisma.user.count(),
        prisma.review.count(),
        prisma.rating.count(),
      ]);

      return NextResponse.json({ totalMovies, totalUsers, totalReviews, totalRatings });
    } catch {
      return NextResponse.json(fallbackStats());
    }
  }

  if (shouldReturnOptions) {
    try {
      const [genres, actors] = await prisma.$transaction([
        prisma.genre.findMany({ orderBy: { name: "asc" } }),
        prisma.actor.findMany({ orderBy: { name: "asc" } }),
      ]);

      return NextResponse.json({ genres, actors });
    } catch {
      return NextResponse.json(mapFallbackOptions());
    }
  }

  try {
    const movies = await prisma.movie.findMany({
      where: {
        ...(search
          ? {
              title: {
                contains: search,
              },
            }
          : {}),
        ...(Number.isInteger(genreId) && genreId > 0
          ? {
              movieGenres: {
                some: {
                  genreId,
                },
              },
            }
          : {}),
        ...(Number.isInteger(year) && year > 0 ? { releaseYear: year } : {}),
      },
      include: {
        movieGenres: {
          include: {
            genre: true,
          },
        },
        ratings: true,
      },
      orderBy: {
        releaseYear: "desc",
      },
      take: Number.isInteger(take) ? Math.max(1, Math.min(take, 100)) : 24,
    });

    const payload = movies.map((movie) => ({
      id: movie.id,
      title: movie.title,
      posterUrl: movie.posterUrl,
      releaseYear: movie.releaseYear,
      durationMinutes: movie.durationMinutes,
      director: movie.director,
      genres: movie.movieGenres.map((item) => item.genre),
      averageRating: average(movie.ratings.map((item) => item.value)),
    }));

    const sortedPayload = sortMovies(payload, sort);

    return NextResponse.json({ movies: sortedPayload });
  } catch {
    let fallback = mapFallbackMoviesToCards();

    if (search) {
      const normalized = search.toLowerCase();
      fallback = fallback.filter((movie) => movie.title.toLowerCase().includes(normalized));
    }

    if (Number.isInteger(genreId) && genreId > 0) {
      fallback = fallback.filter((movie) => movie.genres.some((genre) => genre.id === genreId));
    }

    if (Number.isInteger(year) && year > 0) {
      fallback = fallback.filter((movie) => movie.releaseYear === year);
    }

    fallback = sortMovies(fallback, sort);

    const limited = fallback.slice(0, Number.isInteger(take) ? Math.max(1, Math.min(take, 100)) : 24);

    return NextResponse.json({ movies: limited, fallback: true });
  }
}

export async function POST(request: Request) {
  const session = await getRequestAuthSession(request);

  if (!session) {
    return unauthorizedResponse();
  }

  if (session.user.role !== "ADMIN") {
    return forbiddenResponse();
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const parsed = movieInputSchema.safeParse(parseMoviePayload(body));

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    const data = parsed.data;

    const movie = await prisma.movie.create({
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
          create: data.genreIds.map((genreId) => ({ genreId })),
        },
        movieActors: {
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

    return NextResponse.json({ movie }, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      return NextResponse.json({ error: "خطای پایگاه داده", code: error.code }, { status: 500 });
    }

    return NextResponse.json(
      {
        error:
          "ایجاد فیلم انجام نشد. قبل از ثبت اطلاعات، اتصال SQL Server و مقدار DATABASE_URL را بررسی کنید.",
      },
      { status: 503 },
    );
  }
}

