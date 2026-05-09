"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { localizeGenreName } from "@/lib/localization";
import { formatNumber, formatRating } from "@/lib/utils";

type WatchlistItem = {
  id: number;
  movie: {
    id: number;
    title: string;
    posterUrl: string;
    releaseYear: number;
    durationMinutes: number;
    director: string;
    averageRating: number;
    genres: { id: number; name: string }[];
  };
};

export default function WatchlistPage() {
  const [items, setItems] = useState<WatchlistItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadWatchlist() {
      const response = await fetch("/api/watchlist", { cache: "no-store" });
      const payload = (await response.json()) as { watchlist: WatchlistItem[] };

      if (!active) return;
      setItems(payload.watchlist ?? []);
      setLoading(false);
    }

    loadWatchlist();

    return () => {
      active = false;
    };
  }, []);

  const removeFromWatchlist = async (movieId: number) => {
    await fetch("/api/watchlist", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ movieId }),
    });

    setItems((prev) => prev.filter((item) => item.movie.id !== movieId));
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-100">واچ‌لیست من</h1>
        <p className="text-sm text-slate-400">فیلم‌هایی که برای تماشا در آینده ذخیره کرده‌اید.</p>
      </div>

      {loading ? (
        <Card>
          <CardContent className="p-10 text-center text-sm text-slate-400">در حال بارگذاری واچ‌لیست...</CardContent>
        </Card>
      ) : !items.length ? (
        <Card>
          <CardContent className="space-y-3 p-10 text-center text-sm text-slate-400">
            <p>واچ‌لیست شما خالی است.</p>
            <Button variant="secondary" className="mx-auto" onClick={() => (window.location.href = "/movies")}>
              مرور فیلم‌ها
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <Card key={item.id} className="border-slate-800/80 bg-slate-900/60">
              <CardContent className="flex flex-col gap-4 p-4 sm:flex-row">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`${item.movie.posterUrl}?auto=format&fit=crop&w=480&q=80`}
                  alt={item.movie.title}
                  className="h-32 w-full rounded-xl object-cover sm:w-24"
                />

                <div className="flex flex-1 flex-col justify-between gap-2">
                  <div>
                    <Link href={`/movies/${item.movie.id}`} className="text-lg font-semibold text-slate-100 hover:text-cyan-300">
                      {item.movie.title}
                    </Link>
                    <p className="text-sm text-slate-400">
                      {formatNumber(item.movie.releaseYear)} · {formatNumber(item.movie.durationMinutes)} دقیقه · {item.movie.director}
                    </p>
                    <p className="mt-1 text-sm text-amber-300">میانگین امتیاز: {formatRating(item.movie.averageRating)}</p>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-2 text-xs text-slate-400">
                      {item.movie.genres.map((genre) => (
                        <span key={genre.id} className="rounded-full bg-slate-800 px-2 py-0.5">
                          {localizeGenreName(genre.name)}
                        </span>
                      ))}
                    </div>

                    <Button variant="ghost" size="sm" onClick={() => removeFromWatchlist(item.movie.id)}>
                      <Trash2 className="ml-1 h-4 w-4" />
                      حذف
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

