"use client";

import { type FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { localizeGenreName } from "@/lib/localization";
import type { ActorType, GenreType } from "@/types";

type MovieFormProps = {
  mode: "create" | "edit";
  movieId?: number;
};

type MovieFormState = {
  title: string;
  description: string;
  posterUrl: string;
  releaseYear: string;
  durationMinutes: string;
  country: string;
  language: string;
  director: string;
  genreIds: number[];
  actorIds: number[];
};

const defaultFormState: MovieFormState = {
  title: "",
  description: "",
  posterUrl: "",
  releaseYear: "",
  durationMinutes: "",
  country: "",
  language: "",
  director: "",
  genreIds: [],
  actorIds: [],
};

export function MovieForm({ mode, movieId }: MovieFormProps) {
  const router = useRouter();
  const [formState, setFormState] = useState<MovieFormState>(defaultFormState);
  const [genres, setGenres] = useState<GenreType[]>([]);
  const [actors, setActors] = useState<ActorType[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadData() {
      try {
        const optionsResponse = await fetch("/api/movies?options=1", { cache: "no-store" });
        const optionsPayload = (await optionsResponse.json()) as {
          genres: GenreType[];
          actors: ActorType[];
        };

        if (!active) return;

        setGenres(optionsPayload.genres ?? []);
        setActors(optionsPayload.actors ?? []);

        if (mode === "edit" && movieId) {
          const movieResponse = await fetch(`/api/movies/${movieId}`, { cache: "no-store" });
          const moviePayload = (await movieResponse.json()) as {
            movie: {
              title: string;
              description: string;
              posterUrl: string;
              releaseYear: number;
              durationMinutes: number;
              country: string;
              language: string;
              director: string;
              genres: GenreType[];
              actors: ActorType[];
            };
          };

          if (!active) return;

          const movie = moviePayload.movie;

          if (movie) {
            setFormState({
              title: movie.title,
              description: movie.description,
              posterUrl: movie.posterUrl,
              releaseYear: String(movie.releaseYear),
              durationMinutes: String(movie.durationMinutes),
              country: movie.country,
              language: movie.language,
              director: movie.director,
              genreIds: movie.genres.map((genre) => genre.id),
              actorIds: movie.actors.map((actor) => actor.id),
            });
          }
        }
      } catch {
        if (active) {
          setError("بارگذاری اطلاعات فرم انجام نشد.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadData();

    return () => {
      active = false;
    };
  }, [mode, movieId]);

  const formTitle = useMemo(() => (mode === "create" ? "ایجاد فیلم" : "ویرایش فیلم"), [mode]);

  const toggleSelection = (list: number[], value: number) => {
    if (list.includes(value)) {
      return list.filter((id) => id !== value);
    }

    return [...list, value];
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError(null);

    const payload = {
      ...formState,
      releaseYear: Number(formState.releaseYear),
      durationMinutes: Number(formState.durationMinutes),
    };

    const endpoint = mode === "create" ? "/api/movies" : `/api/movies/${movieId}`;
    const method = mode === "create" ? "POST" : "PUT";

    const response = await fetch(endpoint, {
      method,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const responseBody = (await response.json().catch(() => null)) as { error?: unknown } | null;
      setError(typeof responseBody?.error === "string" ? responseBody.error : "ذخیره اطلاعات فیلم انجام نشد.");
      setSaving(false);
      return;
    }

    router.push("/admin/movies");
    router.refresh();
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-10 text-center text-sm text-slate-400">در حال بارگذاری فرم...</CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-slate-800/80 bg-slate-900/70">
      <CardHeader>
        <CardTitle>{formTitle}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={submit} className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="title">عنوان</Label>
              <Input
                id="title"
                value={formState.title}
                onChange={(event) => setFormState((prev) => ({ ...prev, title: event.target.value }))}
                required
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="description">توضیحات</Label>
              <Textarea
                id="description"
                value={formState.description}
                onChange={(event) => setFormState((prev) => ({ ...prev, description: event.target.value }))}
                required
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="posterUrl">آدرس پوستر</Label>
              <Input
                id="posterUrl"
                type="url"
                value={formState.posterUrl}
                onChange={(event) => setFormState((prev) => ({ ...prev, posterUrl: event.target.value }))}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="releaseYear">سال انتشار</Label>
              <Input
                id="releaseYear"
                type="number"
                value={formState.releaseYear}
                onChange={(event) => setFormState((prev) => ({ ...prev, releaseYear: event.target.value }))}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="durationMinutes">مدت زمان (دقیقه)</Label>
              <Input
                id="durationMinutes"
                type="number"
                value={formState.durationMinutes}
                onChange={(event) => setFormState((prev) => ({ ...prev, durationMinutes: event.target.value }))}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="country">کشور</Label>
              <Input
                id="country"
                value={formState.country}
                onChange={(event) => setFormState((prev) => ({ ...prev, country: event.target.value }))}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="language">زبان</Label>
              <Input
                id="language"
                value={formState.language}
                onChange={(event) => setFormState((prev) => ({ ...prev, language: event.target.value }))}
                required
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="director">کارگردان</Label>
              <Input
                id="director"
                value={formState.director}
                onChange={(event) => setFormState((prev) => ({ ...prev, director: event.target.value }))}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>ژانرها</Label>
            <div className="grid gap-2 rounded-xl border border-slate-800 bg-slate-900/80 p-3 sm:grid-cols-2 lg:grid-cols-3">
              {genres.map((genre) => (
                <label key={genre.id} className="inline-flex items-center gap-2 text-sm text-slate-300">
                  <input
                    type="checkbox"
                    checked={formState.genreIds.includes(genre.id)}
                    onChange={() =>
                      setFormState((prev) => ({
                        ...prev,
                        genreIds: toggleSelection(prev.genreIds, genre.id),
                      }))
                    }
                  />
                  {localizeGenreName(genre.name)}
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label>بازیگران</Label>
            <div className="grid max-h-64 gap-2 overflow-y-auto rounded-xl border border-slate-800 bg-slate-900/80 p-3 sm:grid-cols-2 lg:grid-cols-3">
              {actors.map((actor) => (
                <label key={actor.id} className="inline-flex items-center gap-2 text-sm text-slate-300">
                  <input
                    type="checkbox"
                    checked={formState.actorIds.includes(actor.id)}
                    onChange={() =>
                      setFormState((prev) => ({
                        ...prev,
                        actorIds: toggleSelection(prev.actorIds, actor.id),
                      }))
                    }
                  />
                  {actor.name}
                </label>
              ))}
            </div>
          </div>

          {error && <p className="text-sm text-rose-300">{error}</p>}

          <div className="flex flex-wrap gap-3">
            <Button type="submit" disabled={saving}>
              {saving ? "در حال ذخیره..." : mode === "create" ? "ایجاد فیلم" : "به‌روزرسانی فیلم"}
            </Button>
            <Button type="button" variant="secondary" onClick={() => router.push("/admin/movies")}>
              انصراف
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

