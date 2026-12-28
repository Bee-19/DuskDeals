"use client";
// OWNER: Nouman - quantity picker + Reserve button on /reserve/[listingId]
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Minus, Plus } from "lucide-react";
import { formatPKR } from "@/lib/utils";

export default function ReserveForm({ listingId, price, maxQty }: { listingId: string; price: number; maxQty: number }) {
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const limit = Math.min(maxQty, 10);

  async function reserve() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: [{ listingId, qty }] }),
      });
      const data = await res.json();
      if (res.status === 401) return router.push(`/signin?next=/reserve/${listingId}`);
      if (!res.ok) throw new Error(data.error ?? "Could not reserve");
      router.replace(`/orders/${data.order.id}`);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not reserve");
      router.refresh(); // show the new stock
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between rounded-2xl bg-paper p-3">
        <span className="text-sm font-bold text-ink">Quantity</span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Less"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            disabled={qty <= 1}
            className="grid h-9 w-9 place-items-center rounded-full bg-card text-ink shadow-card disabled:opacity-40"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-6 text-center text-lg font-extrabold tabular-nums">{qty}</span>
          <button
            type="button"
            aria-label="More"
            onClick={() => setQty((q) => Math.min(limit, q + 1))}
            disabled={qty >= limit}
            className="grid h-9 w-9 place-items-center rounded-full bg-card text-ink shadow-card disabled:opacity-40"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <span className="text-sm text-muted">Pay at the shop</span>
        <span className="text-xl font-extrabold tracking-tight">{formatPKR(price * qty)}</span>
      </div>

      {error && <p className="mt-3 rounded-2xl bg-warn-soft px-3 py-2 text-sm font-semibold text-warn">{error}</p>}

      <button onClick={reserve} disabled={loading} className="btn-primary mt-4 w-full">
        {loading && <Loader2 className="h-4 w-4 animate-spin" />} Reserve {qty > 1 ? `${qty} items` : "it"}
      </button>
      <p className="mt-2 text-center text-xs text-faint">No online payment. Show your pickup code and pay cash at the shop.</p>
    </div>
  );
}
