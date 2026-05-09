import { Suspense } from "react";
import { MoviesClient } from "./MoviesClient";
import { Card, CardContent } from "@/components/ui/card";

export default function MoviesPage() {
  return (
    <Suspense
      fallback={
        <Card>
          <CardContent className="p-10 text-center text-sm text-slate-400">در حال بارگذاری فیلم‌ها...</CardContent>
        </Card>
      }
    >
      <MoviesClient />
    </Suspense>
  );
}
