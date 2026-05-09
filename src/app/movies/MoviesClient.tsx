"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { MovieFilters, type MovieFilterState } from "@/components/movies/MovieFilters";
import { MovieGrid } from "@/components/movies/MovieGrid";
import { Card, CardContent } from "@/components/ui/card";
import type { GenreType, MovieCardType } from "@/types";

export function MoviesClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [movies, setMovies] = useState<MovieCardType[]>([]);
  const [genres, setGenres] = useState<GenreType[]>([]);
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState<MovieFilterState>(() => {
    const sort = searchParams.get("sort");
    return {
      search: searchParams.get("search") ?? "",
      genreId: searchParams.get("genreId") ?? "",
      year: searchParams.get("year") ?? "",
      sort: sort === "oldest" || sort === "highestRated" ? sort : "newest",
    };
  });

  useEffect(() => {
    let active = true;

    async function loadGenres() {
      const response = await fetch("/api/genres", { cache: "no-store" });
      const payload = (await response.json()) as { genres: GenreType[] };
      if (!active) return;
      setGenres(payload.genres ?? []);
    }

    loadGenres();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function loadMovies() {
      const query = new URLSearchParams();
      if (filters.search) query.set("search", filters.search);
      if (filters.genreId) query.set("genreId", filters.genreId);
      if (filters.year) query.set("year", filters.year);
      if (filters.sort) query.set("sort", filters.sort);

      const response = await fetch(`/api/movies?${query.toString()}`, { cache: "no-store" });
      const payload = (await response.json()) as { movies: MovieCardType[] };

      if (!active) return;

      setMovies(payload.movies ?? []);
      setLoading(false);

      const queryString = query.toString();
      router.replace(queryString ? `/movies?${queryString}` : "/movies", { scroll: false });
    }

    loadMovies();

    return () => {
      active = false;
    };
  }, [filters, router]);

  return (
    <div className="space-y-8">
      <section className="space-y-2">
        <h1 className="text-3xl font-bold text-slate-100">مرور فیلم‌ها</h1>
        <p className="text-sm text-slate-400">
          بر اساس عنوان جستجو کنید، با ژانر و سال انتشار فیلتر کنید و نتایج را مرتب‌سازی کنید.
        </p>
      </section>

      <MovieFilters genres={genres} filters={filters} onChange={setFilters} />

      {loading ? (
        <Card>
          <CardContent className="p-10 text-center text-sm text-slate-400">در حال بارگذاری فیلم‌ها...</CardContent>
        </Card>
      ) : (
        <MovieGrid movies={movies} emptyMessage="فیلمی با فیلترهای فعلی پیدا نشد." />
      )}
    </div>
  );
}
