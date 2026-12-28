"use client";
// OWNER: Nouman - cancel a RESERVED order (asks once before cancelling)
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export default function CancelOrderButton({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function cancel() {
    setLoading(true);
    setError("");
    const res = await fetch(`/api/orders/${orderId}`, { method: "DELETE" });
    const data = await res.json().catch(() => ({}));
    setLoading(false);
    if (!res.ok) return setError(data.error ?? "Could not cancel");
    setConfirming(false);
    router.refresh();
  }

  if (!confirming) {
    return (
      <button onClick={() => setConfirming(true)} className="btn-ghost w-full">
        Cancel reservation
      </button>
    );
  }
  return (
    <div className="rounded-2xl bg-warn-soft p-3">
      <p className="text-sm font-bold text-warn">Cancel this reservation?</p>
      <p className="mt-0.5 text-xs text-muted">The food goes back on sale for others.</p>
      {error && <p className="mt-2 text-xs font-semibold text-warn">{error}</p>}
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button onClick={() => setConfirming(false)} className="btn-ghost h-10">Keep it</button>
        <button onClick={cancel} disabled={loading} className="flex h-10 items-center justify-center gap-2 rounded-2xl bg-warn text-sm font-extrabold text-white disabled:opacity-60">
          {loading && <Loader2 className="h-4 w-4 animate-spin" />} Yes, cancel
        </button>
      </div>
    </div>
  );
}
