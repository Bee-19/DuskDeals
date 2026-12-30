"use client";
// OWNER: Batool - quantity picker + Reserve button. Reserving runs the PL/pgSQL
// function public.place_order (05_logic.sql) through supabase.rpc()
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Minus, Plus } from "lucide-react";
import { formatPKR } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";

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
      // One call = one transaction in PostgreSQL: check stock, take it, make the code, save the order
      const supabase = createClient();
      const { data, error: rpcError } = await supabase.rpc("place_order", {
        p_listing_id: listingId,
        p_qty: qty,
      });
      if (rpcError) {
        if (rpcError.message.includes("sign in")) return router.push(`/signin?next=/reserve/${listingId}`);
        throw new Error(rpcError.message);
      }
      const { orderId } = data as { orderId: string; pickupCode: string };
      router.replace(`/orders/${orderId}`);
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
