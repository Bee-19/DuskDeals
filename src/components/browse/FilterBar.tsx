"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

const CATEGORIES = ["Bakery", "Cafe", "Restaurant"];

export default function FilterBar() {
  const router = useRouter();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");

  const category = params.get("category");
  const underLimit = params.get("maxPrice") === "300";

  // Set (or remove) one value in the URL, keep the others
  function setParam(key: string, value: string | null) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    router.push(`/?${next.toString()}`);
  }

  // Chip style: highlighted when active
  const chip = (active: boolean) =>
    cn(
      "rounded-full border px-4 py-2 text-sm font-semibold transition",
      active
        ? "border-brand bg-brand-soft text-brand-ink"
        : "border-line bg-card text-muted"
    );

  return (
    <div className="cb-card space-y-4 p-5">
      {/* Search box (press Enter to search) */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setParam("q", q.trim() || null);
        }}
        className="relative"
      >
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search deals..."
          className="input pl-9"
        />
      </form>

      {/* Chips: clicking an active chip turns it off */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setParam("category", category === c ? null : c)}
            className={chip(category === c)}
          >
            {c}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setParam("maxPrice", underLimit ? null : "300")}
          className={chip(underLimit)}
        >
          Under Rs 300
        </button>
      </div>
    </div>
  );
}