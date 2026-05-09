"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Search } from "lucide-react";
import { MovieGrid } from "@/components/movies/MovieGrid";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { MovieCardType } from "@/types";

async function fetchMovies(query: string) {
  const response = await fetch(`/api/movies?${query}`, { cache: "no-store" });
  const payload = (await response.json()) as { movies: MovieCardType[] };
  return payload.movies ?? [];
}

export default function HomePage() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [featuredMovies, setFeaturedMovies] = useState<MovieCardType[]>([]);
  const [popularMovies, setPopularMovies] = useState<MovieCardType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadHomeData() {
      try {
        const [featured, popular] = await Promise.all([
          fetchMovies("sort=newest&take=4"),
          fetchMovies("sort=highestRated&take=8"),
        ]);

        if (!active) return;
        setFeaturedMovies(featured);
        setPopularMovies(popular);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadHomeData();

    return () => {
      active = false;
    };
  }, []);

  const heroBackgroundMovie = useMemo(() => featuredMovies[0] ?? popularMovies[0], [featuredMovies, popularMovies]);

  return (
    <div className="space-y-14">
      <section className="relative overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-cyan-950/40 px-6 py-14 sm:px-10 lg:px-14">
        {heroBackgroundMovie && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`${heroBackgroundMovie.posterUrl}?auto=format&fit=crop&w=1600&q=80`}
              alt={heroBackgroundMovie.title}
              className="absolute inset-0 h-full w-full object-cover opacity-20"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-900/80 to-transparent" />
          </>
        )}

        <div className="relative max-w-3xl space-y-6">
          <Badge className="bg-cyan-400/15 text-cyan-200">پلتفرم کشف فیلم</Badge>
          <h1 className="text-3xl font-bold leading-tight text-white sm:text-5xl">
            فیلم‌ها را کشف کنید، امتیاز بدهید و نقد بنویسید.
          </h1>
          <p className="max-w-2xl text-sm text-slate-300 sm:text-base">
            فیلم‌های پرطرفدار را مرور کنید، جزئیات را ببینید، به واچ‌لیست اضافه کنید و نظر خود را ثبت کنید.
          </p>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              const query = search.trim();
              router.push(query ? `/movies?search=${encodeURIComponent(query)}` : "/movies");
            }}
            className="flex flex-col gap-3 sm:flex-row"
          >
            <div className="relative w-full">
              <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="جستجوی فیلم، کارگردان یا ژانر..."
                className="h-11 border-slate-700/90 bg-slate-900/80 pr-10"
              />
            </div>
            <Button type="submit" size="lg" className="min-w-[140px]">
              جستجو
            </Button>
          </form>

          <div className="flex flex-wrap items-center gap-3 text-sm text-slate-300">
            <span>دسترسی سریع:</span>
            <Link href="/movies?sort=highestRated" className="rounded-full border border-slate-700 px-3 py-1 hover:border-cyan-400 hover:text-cyan-200">
              بالاترین امتیاز
            </Link>
            <Link href="/movies?sort=newest" className="rounded-full border border-slate-700 px-3 py-1 hover:border-cyan-400 hover:text-cyan-200">
              جدیدترین‌ها
            </Link>
          </div>
        </div>
      </section>

      <section className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-slate-100">فیلم‌های ویژه</h2>
            <p className="text-sm text-slate-400">انتخاب‌های برگزیده با بازخورد بالا.</p>
          </div>
          <Link href="/movies" className="inline-flex items-center gap-1 text-sm font-medium text-cyan-300 hover:text-cyan-200">
            مشاهده همه
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <Card>
            <CardContent className="p-10 text-center text-sm text-slate-400">در حال بارگذاری فیلم‌های ویژه...</CardContent>
          </Card>
        ) : (
          <MovieGrid movies={featuredMovies} emptyMessage="هنوز فیلم ویژه‌ای موجود نیست." />
        )}
      </section>

      <section className="space-y-5">
        <div>
          <h2 className="text-2xl font-semibold text-slate-100">محبوب‌ترین‌های این لحظه</h2>
          <p className="text-sm text-slate-400">فیلم‌هایی با بالاترین امتیاز از نگاه کاربران.</p>
        </div>

        {loading ? (
          <Card>
            <CardContent className="p-10 text-center text-sm text-slate-400">در حال بارگذاری فیلم‌های محبوب...</CardContent>
          </Card>
        ) : (
          <MovieGrid movies={popularMovies} emptyMessage="فیلم‌های محبوب در این بخش نمایش داده می‌شوند." />
        )}
      </section>

      <section className="rounded-3xl border border-slate-800 bg-gradient-to-r from-slate-900 to-slate-800/70 p-8 text-center sm:p-10">
        <h3 className="text-2xl font-semibold text-slate-100">آماده مرور کل آرشیو هستید؟</h3>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-400">
          همه فیلم‌ها را ببینید، با فیلترهای هوشمند جستجو کنید و واچ‌لیست شخصی خود را بسازید.
        </p>
        <Button asChild className="mt-6" size="lg">
          <Link href="/movies">مرور همه فیلم‌ها</Link>
        </Button>
      </section>
    </div>
  );
}

