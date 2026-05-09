"use client";

import { type FormEvent, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Clock3, Globe, Languages, Plus, Star } from "lucide-react";
import { MovieGrid } from "@/components/movies/MovieGrid";
import { RatingStars } from "@/components/movies/RatingStars";
import { ReviewCard } from "@/components/movies/ReviewCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { localizeCountryName, localizeGenreName, localizeLanguageName } from "@/lib/localization";
import { formatNumber, formatRating } from "@/lib/utils";
import type { MovieDetailType } from "@/types";

export default function MovieDetailsPage() {
  const params = useParams<{ id: string }>();
  const movieId = Number(params.id);
  const hasValidMovieId = Number.isInteger(movieId) && movieId > 0;

  const [movie, setMovie] = useState<MovieDetailType | null>(null);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [submittingRating, setSubmittingRating] = useState(false);

  const loadMovie = useCallback(async () => {
    const response = await fetch(`/api/movies/${movieId}`, { cache: "no-store" });

    if (!response.ok) {
      setMovie(null);
      setLoading(false);
      return;
    }

    const payload = (await response.json()) as { movie: MovieDetailType };
    setMovie(payload.movie ?? null);
    setRating(payload.movie?.userRating ?? 0);
    setLoading(false);
  }, [movieId]);

  useEffect(() => {
    if (!hasValidMovieId) {
      return;
    }

    let active = true;

    async function fetchInitialMovie() {
      const response = await fetch(`/api/movies/${movieId}`, { cache: "no-store" });

      if (!active) return;

      if (!response.ok) {
        setMovie(null);
        setLoading(false);
        return;
      }

      const payload = (await response.json()) as { movie: MovieDetailType };
      setMovie(payload.movie ?? null);
      setRating(payload.movie?.userRating ?? 0);
      setLoading(false);
    }

    fetchInitialMovie();

    return () => {
      active = false;
    };
  }, [hasValidMovieId, movieId]);

  const handleSaveRating = async () => {
    if (!rating) return;

    setSubmittingRating(true);
    const response = await fetch("/api/ratings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ movieId, value: rating }),
    });

    if (response.ok) {
      setFeedback("امتیاز شما با موفقیت ثبت شد.");
      await loadMovie();
    } else {
      setFeedback("ثبت امتیاز انجام نشد. اتصال پایگاه داده را بررسی کنید.");
    }

    setSubmittingRating(false);
  };

  const handleSubmitReview = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!review.trim()) return;

    setSubmittingReview(true);
    const response = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ movieId, content: review.trim() }),
    });

    if (response.ok) {
      setReview("");
      setFeedback("نقد شما با موفقیت منتشر شد.");
      await loadMovie();
    } else {
      setFeedback("انتشار نقد انجام نشد. اتصال پایگاه داده را بررسی کنید.");
    }

    setSubmittingReview(false);
  };

  const handleAddToWatchlist = async () => {
    const response = await fetch("/api/watchlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ movieId }),
    });

    if (response.ok) {
      setFeedback("فیلم به واچ‌لیست اضافه شد.");
      return;
    }

    if (response.status === 409) {
      setFeedback("این فیلم قبلا در واچ‌لیست شما ثبت شده است.");
      return;
    }

    setFeedback("به‌روزرسانی واچ‌لیست انجام نشد. اتصال پایگاه داده را بررسی کنید.");
  };

  if (!hasValidMovieId) {
    return (
      <Card>
        <CardContent className="space-y-4 p-12 text-center">
          <p className="text-slate-300">شناسه فیلم نامعتبر است.</p>
          <Button onClick={() => window.history.back()} variant="secondary">
            بازگشت
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="p-12 text-center text-sm text-slate-400">در حال بارگذاری جزئیات فیلم...</CardContent>
      </Card>
    );
  }

  if (!movie) {
    return (
      <Card>
        <CardContent className="space-y-4 p-12 text-center">
          <p className="text-slate-300">فیلم موردنظر پیدا نشد.</p>
          <Button onClick={() => window.history.back()} variant="secondary">
            بازگشت
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-10">
      <section className="grid gap-8 lg:grid-cols-[320px_1fr]">
        <Card className="overflow-hidden border-slate-800/80 bg-slate-900/70">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`${movie.posterUrl}?auto=format&fit=crop&w=900&q=80`}
            alt={movie.title}
            className="h-full max-h-[500px] w-full object-cover"
          />
        </Card>

        <Card className="border-slate-800/80 bg-slate-900/65">
          <CardContent className="space-y-6 p-6 sm:p-8">
            <div className="space-y-3">
              <h1 className="text-3xl font-bold text-slate-100">{movie.title}</h1>
              <p className="text-sm leading-7 text-slate-300">{movie.description}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {movie.genres.map((genre) => (
                <Badge key={genre.id}>{localizeGenreName(genre.name)}</Badge>
              ))}
            </div>

            <div className="grid gap-3 text-sm text-slate-300 sm:grid-cols-2">
              <p className="inline-flex items-center gap-2">
                <Star className="h-4 w-4 text-amber-400" />
                میانگین امتیاز: <span className="font-semibold text-slate-100">{formatRating(movie.averageRating)} از ۵</span>
              </p>
              <p className="inline-flex items-center gap-2">
                <Clock3 className="h-4 w-4 text-cyan-300" />
                مدت زمان: {formatNumber(movie.durationMinutes)} دقیقه
              </p>
              <p className="inline-flex items-center gap-2">
                <Globe className="h-4 w-4 text-cyan-300" />
                کشور: {localizeCountryName(movie.country)}
              </p>
              <p className="inline-flex items-center gap-2">
                <Languages className="h-4 w-4 text-cyan-300" />
                زبان: {localizeLanguageName(movie.language)}
              </p>
              <p>
                کارگردان: <span className="font-medium text-slate-100">{movie.director}</span>
              </p>
              <p>
                سال انتشار: <span className="font-medium text-slate-100">{formatNumber(movie.releaseYear)}</span>
              </p>
            </div>

            <div>
              <p className="mb-2 text-sm font-medium text-slate-200">بازیگران</p>
              <div className="flex flex-wrap gap-2">
                {movie.actors.map((actor) => (
                  <Badge key={actor.id} variant="secondary">
                    {actor.name}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
              <p className="text-sm font-medium text-slate-200">امتیاز شما</p>
              <RatingStars value={rating} onChange={setRating} />
              <div className="flex flex-wrap gap-3">
                <Button onClick={handleSaveRating} disabled={!rating || submittingRating}>
                  {submittingRating ? "در حال ذخیره..." : "ثبت امتیاز"}
                </Button>
                <Button variant="secondary" onClick={handleAddToWatchlist}>
                  <Plus className="ml-1 h-4 w-4" />
                  افزودن به واچ‌لیست
                </Button>
              </div>
            </div>

            {feedback && <p className="text-sm text-cyan-200">{feedback}</p>}
          </CardContent>
        </Card>
      </section>

      <section className="space-y-5">
        <h2 className="text-2xl font-semibold text-slate-100">نقدها</h2>

        <Card className="border-slate-800/80 bg-slate-900/65">
          <CardHeader>
            <CardTitle>ثبت نقد جدید</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmitReview} className="space-y-3">
              <Textarea
                value={review}
                onChange={(event) => setReview(event.target.value)}
                placeholder="نظر خود را درباره این فیلم بنویسید..."
              />
              <Button type="submit" disabled={submittingReview || review.trim().length < 5}>
                {submittingReview ? "در حال انتشار..." : "انتشار نقد"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-3">
          {movie.reviews.length ? (
            movie.reviews.map((item) => <ReviewCard key={item.id} review={item} />)
          ) : (
            <Card>
              <CardContent className="p-8 text-center text-sm text-slate-400">هنوز نقدی ثبت نشده است. اولین نفر باشید.</CardContent>
            </Card>
          )}
        </div>
      </section>

      <section className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-slate-100">فیلم‌های مشابه</h2>
          <Link href="/movies" className="text-sm font-medium text-cyan-300 hover:text-cyan-200">
            مرور همه فیلم‌ها
          </Link>
        </div>
        <MovieGrid movies={movie.similarMovies} emptyMessage="فعلا فیلم مشابهی پیدا نشد." />
      </section>
    </div>
  );
}

