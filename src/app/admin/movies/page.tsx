"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableCell, TableHead, TableRow } from "@/components/ui/table";
import { formatNumber, formatRating } from "@/lib/utils";
import type { MovieCardType } from "@/types";

export default function AdminMoviesPage() {
  const [movies, setMovies] = useState<MovieCardType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadMovies() {
      const response = await fetch("/api/movies?sort=newest&take=100", { cache: "no-store" });
      const payload = (await response.json()) as { movies: MovieCardType[] };

      if (!active) return;
      setMovies(payload.movies ?? []);
      setLoading(false);
    }

    loadMovies();

    return () => {
      active = false;
    };
  }, []);

  const deleteMovie = async (id: number) => {
    const shouldDelete = window.confirm("این فیلم حذف شود؟");
    if (!shouldDelete) return;

    const response = await fetch(`/api/movies/${id}`, {
      method: "DELETE",
    });

    if (response.ok) {
      setMovies((prev) => prev.filter((item) => item.id !== id));
      return;
    }

    alert("حذف فیلم انجام نشد. اتصال پایگاه داده را بررسی کنید.");
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-100">مدیریت فیلم‌ها</h1>
          <p className="text-sm text-slate-400">ایجاد، ویرایش و حذف فیلم‌ها از پنل مدیریت.</p>
        </div>
        <Button asChild>
          <Link href="/admin/movies/create">
            <Plus className="ml-1 h-4 w-4" />
            ایجاد فیلم
          </Link>
        </Button>
      </div>

      <Card className="border-slate-800/80 bg-slate-900/70">
        <CardHeader>
          <CardTitle>لیست فیلم‌ها</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="py-8 text-center text-sm text-slate-400">در حال بارگذاری فیلم‌ها...</p>
          ) : (
            <Table>
              <thead>
                <TableRow>
                  <TableHead>عنوان</TableHead>
                  <TableHead>سال</TableHead>
                  <TableHead>کارگردان</TableHead>
                  <TableHead>امتیاز</TableHead>
                  <TableHead className="text-right">عملیات</TableHead>
                </TableRow>
              </thead>
              <tbody>
                {movies.map((movie) => (
                  <TableRow key={movie.id}>
                    <TableCell className="font-medium text-slate-100">{movie.title}</TableCell>
                    <TableCell>{formatNumber(movie.releaseYear)}</TableCell>
                    <TableCell>{movie.director}</TableCell>
                    <TableCell>{formatRating(movie.averageRating)}</TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center gap-2">
                        <Button size="sm" variant="secondary" asChild>
                          <Link href={`/admin/movies/${movie.id}/edit`}>
                            <Pencil className="ml-1 h-3.5 w-3.5" />
                            ویرایش
                          </Link>
                        </Button>
                        <Button size="sm" variant="danger" onClick={() => deleteMovie(movie.id)}>
                          <Trash2 className="ml-1 h-3.5 w-3.5" />
                          حذف
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </tbody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

