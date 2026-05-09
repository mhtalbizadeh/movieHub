import { CalendarDays } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";
import type { ReviewType } from "@/types";

type ReviewCardProps = {
  review: ReviewType;
};

export function ReviewCard({ review }: ReviewCardProps) {
  return (
    <Card className="border-slate-800/80 bg-slate-900/60">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <p className="text-sm font-semibold text-slate-100">{review.user.name}</p>
        <div className="inline-flex items-center gap-1 text-xs text-slate-400">
          <CalendarDays className="h-3.5 w-3.5" />
          {formatDate(review.createdAt)}
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm leading-6 text-slate-300">{review.content}</p>
      </CardContent>
    </Card>
  );
}

