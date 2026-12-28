"use client";
import { Moon, Sun, Monitor } from "lucide-react";
import { useTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";

/** Light / Dark / Auto switch. Goes on the profile page (Nouman). */
export default function ThemeToggle() {
  const { mode, setMode } = useTheme();
  const opts = [
    { m: "light" as const, label: "Light", Icon: Sun },
    { m: "dark" as const, label: "Dark", Icon: Moon },
    { m: "system" as const, label: "Auto", Icon: Monitor },
  ];
  return (
    <div className="inline-flex rounded-full bg-paper p-1">
      {opts.map(({ m, label, Icon }) => (
        <button key={m} onClick={() => setMode(m)} className={cn("flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold", mode === m ? "bg-card text-ink shadow-card" : "text-muted")}>
          <Icon className="h-3.5 w-3.5" /> {label}
        </button>
      ))}
    </div>
  );
}
