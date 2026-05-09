import Link from "next/link";
import { Clock3 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { localizeGenreName } from "@/lib/localization";
import { formatNumber, formatRating } from "@/lib/utils";
import type { MovieCardType } from "@/types";

type MovieCardProps = {
  movie: MovieCardType;
};

export function MovieCard({ movie }: MovieCardProps) {
  return (
    <Link href={`/movies/${movie.id}`}>
      <Card className="group overflow-hidden border-slate-800/70 bg-slate-900/60 transition-all duration-300 hover:-translate-y-1 hover:border-cyan-400/40 hover:shadow-[0_18px_40px_-26px_rgba(6,182,212,0.7)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`${movie.posterUrl}?auto=format&fit=crop&w=600&q=80`}
          alt={movie.title}
          className="h-72 w-full object-cover transition duration-500 group-hover:scale-105"
        />

        <div className="space-y-3 p-4">
          <div className="flex items-start justify-between gap-3">
            <h3 className="line-clamp-2 text-base font-semibold text-slate-100">{movie.title}</h3>
            <span className="rounded-full bg-amber-400/20 px-2 py-0.5 text-xs font-semibold text-amber-300">
              {formatRating(movie.averageRating)}
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {movie.genres.slice(0, 3).map((genre) => (
              <Badge key={genre.id} variant="secondary">
                {localizeGenreName(genre.name)}
              </Badge>
            ))}
          </div>

          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{formatNumber(movie.releaseYear)}</span>
            <span className="inline-flex items-center gap-1">
              <Clock3 className="h-3.5 w-3.5" />
              {formatNumber(movie.durationMinutes)} دقیقه
            </span>
          </div>
        </div>
      </Card>
    </Link>
  );
}

