"use client";

import { useState } from "react";
import { Loader2, CheckCircle2 } from "lucide-react";
import { cn, formatPKR, formatTime } from "@/lib/utils";
import type { OrderSummary } from "@/types";

// Badge colours per status (only theme classes)
const STATUS_STYLE: Record<string, string> = {
  RESERVED: "bg-warn-soft text-warn",
  COLLECTED: "bg-ok-soft text-ok",
  NO_SHOW: "bg-brand-soft text-brand-ink",
  CANCELLED: "bg-tint text-muted",
};

const STATUS_LABEL: Record<string, string> = {
  RESERVED: "Reserved",
  COLLECTED: "Collected",
  NO_SHOW: "No-show",
  CANCELLED: "Cancelled",
};

export function OrdersBoard({ initialOrders }: { initialOrders: OrderSummary[] }) {
  const [orders, setOrders] = useState<OrderSummary[]>(initialOrders);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleComplete(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch("/api/orders/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Something went wrong");
        setLoading(false);
        return;
      }

      // Success: show a message, clear the box, and reload the list
      setSuccess(`Order ${data.order.pickupCode} collected. Total ${formatPKR(data.order.total)}.`);
      setCode("");

      const listRes = await fetch("/api/merchant/orders");
      if (listRes.ok) {
        const listData = await listRes.json();
        setOrders(listData.orders);
      }
    } catch {
      setError("Could not reach the server. Please try again.");
    }
    setLoading(false);
  }

  const waiting = orders.filter((o) => o.status === "RESERVED").length;

  return (
    <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
      {/* Left: code entry */}
      <form onSubmit={handleComplete} className="cb-card h-fit space-y-4 p-6">
        <div>
          <label className="label" htmlFor="code">Pickup code</label>
          <input
            id="code"
            className="input text-center text-xl font-extrabold uppercase tracking-widest"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="CB-XXXX"
            autoComplete="off"
          />
        </div>

        {error && (
          <div className="rounded-2xl bg-warn-soft px-4 py-3 text-sm text-warn">{error}</div>
        )}
        {success && (
          <div className="flex items-center gap-2 rounded-2xl bg-ok-soft px-4 py-3 text-sm text-ok">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {success}
          </div>
        )}

        <button
          type="submit"
          disabled={loading || !code.trim()}
          className="btn-primary flex w-full items-center justify-center gap-2 disabled:opacity-60"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {loading ? "Checking..." : "Complete"}
        </button>

        <p className="text-sm text-muted">
          {waiting} {waiting === 1 ? "order is" : "orders are"} waiting for pickup.
        </p>
      </form>

      {/* Right: today's orders */}
      <div className="space-y-3">
        {orders.length === 0 && (
          <div className="cb-card p-8 text-center text-muted">No orders yet today.</div>
        )}

        {orders.map((o) => (
          <div key={o.id} className="cb-card p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-lg font-extrabold tracking-wider text-ink">{o.pickupCode}</p>
                <p className="text-sm text-muted">
                  {o.customerName ?? "Customer"} · {formatTime(o.createdAt)}
                </p>
              </div>
              <span
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-bold",
                  STATUS_STYLE[o.status] ?? "bg-tint text-muted"
                )}
              >
                {STATUS_LABEL[o.status] ?? o.status}
              </span>
            </div>

            <ul className="mt-3 space-y-1 text-sm text-ink">
              {o.items.map((it, i) => (
                <li key={i}>
                  {it.qty} × {it.title}
                </li>
              ))}
            </ul>

            <p className="mt-3 text-sm font-bold text-ink">{formatPKR(o.total)} · cash at pickup</p>
          </div>
        ))}
      </div>
    </div>
  );
}