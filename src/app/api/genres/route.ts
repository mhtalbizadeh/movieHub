import { NextResponse } from "next/server";
import { getRequestAuthSession, unauthorizedResponse } from "@/lib/auth/server";
import { prisma } from "@/lib/prisma";
import { fallbackGenres } from "@/lib/fallback-data";

export async function GET(request: Request) {
  const session = await getRequestAuthSession(request);

  if (!session) {
    return unauthorizedResponse();
  }

  try {
    const genres = await prisma.genre.findMany({
      orderBy: {
        name: "asc",
      },
    });

    return NextResponse.json({ genres });
  } catch {
    return NextResponse.json({ genres: fallbackGenres, fallback: true });
  }
}

