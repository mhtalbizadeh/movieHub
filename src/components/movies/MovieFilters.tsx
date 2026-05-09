"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { localizeGenreName } from "@/lib/localization";
import { formatNumber } from "@/lib/utils";
import type { GenreType } from "@/types";

export type MovieFilterState = {
  search: string;
  genreId: string;
  year: string;
  sort: "newest" | "oldest" | "highestRated";
};

type MovieFiltersProps = {
  genres: GenreType[];
  filters: MovieFilterState;
  onChange: (next: MovieFilterState) => void;
};

export function MovieFilters({ genres, filters, onChange }: MovieFiltersProps) {
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 12 }, (_, index) => String(currentYear - index));

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 sm:p-5">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-1.5">
          <Label htmlFor="search">جستجو</Label>
          <Input
            id="search"
            placeholder="جستجو بر اساس عنوان..."
            value={filters.search}
            onChange={(event) => onChange({ ...filters, search: event.target.value })}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="genre">ژانر</Label>
          <Select
            id="genre"
            value={filters.genreId}
            onChange={(event) => onChange({ ...filters, genreId: event.target.value })}
          >
            <option value="">همه ژانرها</option>
            {genres.map((genre) => (
              <option key={genre.id} value={String(genre.id)}>
                {localizeGenreName(genre.name)}
              </option>
            ))}
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="year">سال انتشار</Label>
          <Select id="year" value={filters.year} onChange={(event) => onChange({ ...filters, year: event.target.value })}>
            <option value="">همه سال‌ها</option>
            {years.map((year) => (
              <option key={year} value={year}>
                {formatNumber(Number(year))}
              </option>
            ))}
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="sort">مرتب‌سازی</Label>
          <Select
            id="sort"
            value={filters.sort}
            onChange={(event) => onChange({ ...filters, sort: event.target.value as MovieFilterState["sort"] })}
          >
            <option value="newest">جدیدترین</option>
            <option value="oldest">قدیمی‌ترین</option>
            <option value="highestRated">بالاترین امتیاز</option>
          </Select>
        </div>
      </div>
    </div>
  );
}

