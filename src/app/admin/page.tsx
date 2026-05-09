"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Film, MessageSquareText, Star, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatNumber } from "@/lib/utils";

type Stats = {
  totalMovies: number;
  totalUsers: number;
  totalReviews: number;
  totalRatings: number;
};

const statConfig = [
  { key: "totalMovies", label: "تعداد فیلم‌ها", icon: Film },
  { key: "totalUsers", label: "تعداد کاربران", icon: Users },
  { key: "totalReviews", label: "تعداد نقدها", icon: MessageSquareText },
  { key: "totalRatings", label: "تعداد امتیازها", icon: Star },
] as const;

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats>({
    totalMovies: 0,
    totalUsers: 0,
    totalReviews: 0,
    totalRatings: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadStats() {
      const response = await fetch("/api/movies?stats=1", { cache: "no-store" });
      const payload = (await response.json()) as Stats;
      if (!active) return;

      setStats(payload);
      setLoading(false);
    }

    loadStats();

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-100">داشبورد مدیریت</h1>
          <p className="text-sm text-slate-400">نمای کلی فعالیت پلتفرم و دسترسی سریع به بخش مدیریت فیلم‌ها.</p>
        </div>
        <Button variant="secondary" asChild>
          <Link href="/admin/movies/create">ایجاد فیلم جدید</Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statConfig.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.key} className="border-slate-800/80 bg-slate-900/70">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-slate-300">{item.label}</CardTitle>
              </CardHeader>
              <CardContent className="flex items-end justify-between">
                <span className="text-3xl font-semibold text-slate-100">
                  {loading ? "..." : formatNumber(stats[item.key])}
                </span>
                <Icon className="h-5 w-5 text-cyan-300" />
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card className="border-slate-800/80 bg-slate-900/70">
        <CardHeader>
          <CardTitle>دسترسی سریع</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/admin/movies">مدیریت فیلم‌ها</Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href="/movies">مشاهده کاتالوگ عمومی</Link>
          </Button>
          <Button asChild variant="ghost">
            <Link href="/watchlist">باز کردن واچ‌لیست</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

