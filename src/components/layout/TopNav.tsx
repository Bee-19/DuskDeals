"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Leaf, Home, MapPin, ClipboardList } from "lucide-react";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/", label: "Home", Icon: Home },
  { href: "/map", label: "Nearby", Icon: MapPin },
  { href: "/orders", label: "Orders", Icon: ClipboardList },
];

/** Desktop-only header (lg and up). Mobile keeps the bottom tab bar. (Theme - don't change) */
export function TopNav() {
  const path = usePathname();
  // First letter of the logged-in user's name (or email). "·" while loading / logged out.
  const [initial, setInitial] = useState("·");
  useEffect(() => {
    fetch("/api/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((me) => {
        const first = (me?.name || me?.email || "").trim()[0];
        if (first) setInitial(first.toUpperCase());
      })
      .catch(() => {});
  }, []);

  return (
    <header className="sticky top-0 z-30 hidden border-b border-line bg-card/90 backdrop-blur lg:block">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-8 px-6">
        <Link href="/" className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-ink">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand text-white"><Leaf className="h-5 w-5" /></span>
          ClosingBite
        </Link>
        <nav className="flex items-center gap-1">
          {LINKS.map(({ href, label, Icon }) => {
            const on = href === "/" ? path === "/" : path.startsWith(href);
            return (
              <Link key={href} href={href} className={cn("flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition", on ? "bg-brand-soft text-brand" : "text-muted hover:bg-paper hover:text-ink")}>
                <Icon className="h-4 w-4" /> {label}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <Link href="/profile" aria-label="Your account" className={cn("grid h-10 w-10 place-items-center rounded-full bg-brand text-sm font-extrabold text-white ring-offset-2 ring-offset-card", path.startsWith("/profile") && "ring-2 ring-brand")}>
            {initial}
          </Link>
        </div>
      </div>
    </header>
  );
}
