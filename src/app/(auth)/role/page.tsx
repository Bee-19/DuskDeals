"use client";
// OWNER: Nouman | FR-1 Role | Sprint 1
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShoppingBag, Store, Loader2 } from "lucide-react";
import { AuthCard, btnCls } from "@/components/ui/AuthCard";
import { cn } from "@/lib/utils";
import type { Role } from "@/types";

const OPTIONS: { role: Role; title: string; text: string; Icon: typeof Store }[] = [
  { role: "CUSTOMER", title: "Customer", text: "Find cheap food near me", Icon: ShoppingBag },
  { role: "MERCHANT", title: "Shop owner", text: "Sell my leftover food", Icon: Store },
];

export default function RolePage() {
  const router = useRouter();
  const [role, setRole] = useState<Role | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function save() {
    if (!role) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });
      const data = await res.json();
      if (res.status === 401) return router.replace("/signin");
      if (!res.ok) throw new Error(data.error ?? "Something went wrong");
      router.replace(data.next);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthCard title="How will you use ClosingBite?" subtitle="Pick one. You can only choose this once.">
      <div className="grid grid-cols-2 gap-3">
        {OPTIONS.map(({ role: r, title, text, Icon }) => (
          <button
            key={r}
            type="button"
            onClick={() => setRole(r)}
            className={cn(
              "flex flex-col items-center gap-2 rounded-3xl border-2 p-4 text-center transition",
              role === r ? "border-brand bg-brand-soft" : "border-line bg-paper hover:border-brand/40",
            )}
          >
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-card text-brand shadow-card">
              <Icon className="h-5 w-5" />
            </span>
            <span className="text-sm font-extrabold text-ink">{title}</span>
            <span className="text-xs text-muted">{text}</span>
          </button>
        ))}
      </div>
      {error && <p className="mt-3 rounded-2xl bg-warn-soft px-3 py-2 text-xs font-semibold text-warn">{error}</p>}
      <button onClick={save} disabled={!role || loading} className={cn(btnCls, "mt-5")}>
        {loading && <Loader2 className="h-4 w-4 animate-spin" />} Continue
      </button>
    </AuthCard>
  );
}
