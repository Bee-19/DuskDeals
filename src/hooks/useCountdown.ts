"use client";
import { useEffect, useState } from "react";

export interface Countdown {
  totalMs: number;
  hours: number;
  minutes: number;
  seconds: number;
  isOver: boolean;
  /** "urgent" < 15 min, "soon" < 60 min, else "normal" */
  urgency: "normal" | "soon" | "urgent";
}

function compute(target: Date): Countdown {
  const totalMs = Math.max(0, target.getTime() - Date.now());
  const s = Math.floor(totalMs / 1000);
  const minutesTotal = Math.floor(s / 60);
  return {
    totalMs,
    hours: Math.floor(s / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
    isOver: totalMs === 0,
    urgency: minutesTotal < 15 ? "urgent" : minutesTotal < 60 ? "soon" : "normal",
  };
}

/** Ticks once per second until the target time. */
export function useCountdown(targetIso: string): Countdown {
  const target = new Date(targetIso);
  const [state, setState] = useState<Countdown>(() => compute(target));

  useEffect(() => {
    setState(compute(target));
    const id = setInterval(() => {
      const next = compute(target);
      setState(next);
      if (next.isOver) clearInterval(id);
    }, 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetIso]);

  return state;
}
