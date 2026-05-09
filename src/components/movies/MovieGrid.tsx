import { Film } from "lucide-react";
import type { MovieCardType } from "@/types";
import { MovieCard } from "./MovieCard";

type MovieGridProps = {
  movies: MovieCardType[];
  emptyMessage?: string;
};

export function MovieGrid({ movies, emptyMessage = "فیلمی پیدا نشد." }: MovieGridProps) {
  if (!movies.length) {
    return (
      <div className="flex min-h-56 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-700 bg-slate-900/50 p-8 text-center">
        <Film className="mb-3 h-8 w-8 text-slate-500" />
        <p className="text-sm text-slate-300">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {movies.map((movie) => (
        <MovieCard key={movie.id} movie={movie} />
      ))}
    </div>
  );
}

