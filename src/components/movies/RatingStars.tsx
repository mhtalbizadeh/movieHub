"use client";

import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

type RatingStarsProps = {
  value: number;
  onChange?: (value: number) => void;
  readOnly?: boolean;
  size?: "sm" | "md" | "lg";
};

export function RatingStars({ value, onChange, readOnly = false, size = "md" }: RatingStarsProps) {
  const iconSize = size === "sm" ? "h-4 w-4" : size === "lg" ? "h-6 w-6" : "h-5 w-5";

  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: 5 }, (_, index) => {
        const current = index + 1;
        const filled = current <= value;

        return (
          <button
            key={current}
            type="button"
            onClick={() => onChange?.(current)}
            disabled={readOnly}
            className={cn("transition-transform", !readOnly && "hover:scale-110")}
            aria-label={`ثبت امتیاز ${current} از ۵`}
          >
            <Star
              className={cn(iconSize, filled ? "fill-amber-400 text-amber-400" : "text-slate-500")}
              strokeWidth={1.8}
            />
          </button>
        );
      })}
    </div>
  );
}

