// OWNER: Batool | My orders - total saved comes from a PL/pgSQL function
import Link from "next/link";
import { requireRole } from "@/server/services/authService";
import { getMyOrders, getTotalSaved } from "@/server/services/orderService";
import { cn, formatPKR, formatTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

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

export default async function MyOrdersPage() {
  const user = await requireRole("CUSTOMER");
  const [orders, totalSaved] = await Promise.all([
    getMyOrders(user.id),
    getTotalSaved(user.id), // scalar function public.customer_total_saved (only collected orders)
  ]);

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-3xl font-extrabold tracking-[-0.03em] text-ink">My orders</h1>

      {/* Total saved */}
      <div className="cb-card mt-6 p-6">
        <p className="text-sm text-muted">Total saved so far</p>
        <p className="mt-1 text-3xl font-extrabold tracking-[-0.03em] text-ok">{formatPKR(totalSaved)}</p>
      </div>

      {orders.length === 0 && (
        <div className="cb-card mt-4 p-8 text-center text-muted">
          You have no orders yet.{" "}
          <Link href="/" className="font-bold text-brand">
            Find a deal near you
          </Link>
        </div>
      )}

      <div className="mt-4 space-y-3">
        {orders.map((o) => (
          <Link key={o.id} href={`/orders/${o.id}`} className="cb-card block p-5 transition hover:shadow-lg">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-lg font-extrabold text-ink">{o.shop.name}</p>
                <p className="text-sm text-muted">
                  {new Date(o.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })} ·{" "}
                  {formatTime(o.createdAt)}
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

            <div className="mt-3 flex items-center justify-between text-sm">
              <span className="font-bold text-ink">{formatPKR(o.total)} · cash at pickup</span>
              {/* Only show the code while the order is still waiting */}
              {o.status === "RESERVED" && (
                <span className="font-extrabold tracking-wider text-brand">{o.pickupCode}</span>
              )}
            </div>
            {(o.saved ?? 0) > 0 && (
              <p className="mt-1 text-xs text-ok">You saved {formatPKR(o.saved ?? 0)}</p>
            )}
          </Link>
        ))}
      </div>
    </main>
  );
}