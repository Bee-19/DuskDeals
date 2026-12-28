// OWNER: Nouman | FR-6 Pickup code
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, Clock, MapPin, XCircle } from "lucide-react";
import { requireUser } from "@/server/services/authService";
import { getOrder } from "@/server/services/orderService";
import { CountdownTimer } from "@/components/ui/CountdownTimer";
import PickupQR from "@/components/orders/PickupQR";
import CancelOrderButton from "@/components/orders/CancelOrderButton";
import { cn, formatPKR, formatTime } from "@/lib/utils";
import type { OrderStatus } from "@/types";

export const dynamic = "force-dynamic";

const BANNER: Record<OrderStatus, { title: string; text: string; cls: string; Icon: typeof Clock }> = {
  RESERVED: { title: "Reserved!", text: "Show this code at the counter and pay at the shop.", cls: "bg-ok-soft text-ok", Icon: CheckCircle2 },
  COLLECTED: { title: "Collected", text: "Enjoy your food. You just saved a meal!", cls: "bg-ok-soft text-ok", Icon: CheckCircle2 },
  CANCELLED: { title: "Cancelled", text: "This reservation was cancelled.", cls: "bg-line text-muted", Icon: XCircle },
  NO_SHOW: { title: "Not collected", text: "Pickup time ended before you collected this order.", cls: "bg-warn-soft text-warn", Icon: XCircle },
};

export default async function OrderPage({ params }: { params: { id: string } }) {
  const user = await requireUser();
  const order = await getOrder(params.id, user.id).catch(() => null);
  if (!order) notFound();

  const b = BANNER[order.status];
  const active = order.status === "RESERVED";
  const mapUrl = `https://www.openstreetmap.org/search?query=${encodeURIComponent(order.shop.address)}`;

  return (
    <div className="mx-auto max-w-lg px-4 pb-10 pt-4 lg:pt-10">
      <Link href="/orders" className="mb-4 inline-flex items-center gap-1.5 text-sm font-bold text-muted hover:text-ink">
        <ArrowLeft className="h-4 w-4" /> My orders
      </Link>

      <div className={cn("mb-4 flex items-start gap-3 rounded-3xl p-4", b.cls)}>
        <b.Icon className="mt-0.5 h-5 w-5 shrink-0" />
        <div>
          <p className="font-extrabold">{b.title}</p>
          <p className="text-sm opacity-90">{b.text}</p>
        </div>
      </div>

      <div className="cb-card p-6 text-center">
        <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-muted">Pickup code</p>
        <p className={cn("mt-1 text-4xl font-extrabold tracking-[0.12em]", active ? "text-ink" : "text-faint line-through")}>
          {order.pickupCode}
        </p>
        {active && (
          <div className="mt-4 flex justify-center">
            <PickupQR code={order.pickupCode} />
          </div>
        )}
        {active && order.pickupBy && (
          <p className="mt-4 flex flex-wrap items-center justify-center gap-2 text-sm text-muted">
            Pick up before <b className="text-ink">{formatTime(order.pickupBy)}</b>
            <CountdownTimer until={order.pickupBy} />
          </p>
        )}
      </div>

      <div className="cb-card mt-4 p-5">
        <p className="font-extrabold text-ink">{order.shop.name}</p>
        <a href={mapUrl} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-sm text-muted hover:text-brand">
          <MapPin className="h-3.5 w-3.5" /> {order.shop.address}
        </a>

        <ul className="mt-4 space-y-2 border-t border-line pt-4">
          {order.items.map((it) => (
            <li key={it.title} className="flex justify-between text-sm">
              <span className="text-ink">{it.qty} × {it.title}</span>
              <span className="font-bold">{formatPKR(it.qty * it.price)}</span>
            </li>
          ))}
        </ul>

        <div className="mt-4 flex items-center justify-between rounded-2xl bg-brand-soft p-3">
          <span className="text-sm font-bold text-brand-ink">{active ? "Pay at the shop (cash)" : "Total"}</span>
          <span className="text-lg font-extrabold text-ink">{formatPKR(order.total)}</span>
        </div>
        {!!order.saved && order.saved > 0 && (
          <p className="mt-2 text-center text-xs font-bold text-ok">You save {formatPKR(order.saved)} on this order</p>
        )}
      </div>

      {active && (
        <div className="mt-4">
          <CancelOrderButton orderId={order.id} />
        </div>
      )}
    </div>
  );
}
