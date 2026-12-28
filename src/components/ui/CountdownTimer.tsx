"use client";

import { Clock } from "lucide-react";
import { useCountdown } from "@/hooks/useCountdown";
import { cn } from "@/lib/utils";

interface Props { until: string; label?: string; className?: string }

/** Pill: brand-soft normally, warn-soft when < 15 min. Use on listing cards. */
export function CountdownTimer({ until, label = "", className }: Props) {
  const { hours, minutes, seconds, isOver, urgency } = useCountdown(until);
  if (isOver) return <span className={cn("inline-flex items-center gap-1 rounded-full bg-line px-2 py-0.5 text-[11px] font-bold text-faint", className)}><Clock className="h-3 w-3" /> Closed</span>;
  const pad = (n: number) => n.toString().padStart(2, "0");
  const text = hours > 0 ? `${hours}h ${pad(minutes)}m` : minutes >= 5 ? `${minutes} min` : `${pad(minutes)}:${pad(seconds)}`;
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums",
      urgency === "urgent" ? "bg-warn-soft text-warn animate-pulse" : "bg-brand-soft text-brand-ink", className)}>
      <Clock className="h-3 w-3" /> {label && `${label} `}{text}
    </span>
  );
}
