// OWNER: Nouman | FR-5 Reserve
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin, Store } from "lucide-react";
import { requireRole } from "@/server/services/authService";
import { getReservable } from "@/server/services/orderService";
import { CountdownTimer } from "@/components/ui/CountdownTimer";
import ReserveForm from "@/components/orders/ReserveForm";
import { discountPct, formatPKR, formatTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ReservePage({ params }: { params: { listingId: string } }) {
  await requireRole("CUSTOMER");
  const listing = await getReservable(params.listingId).catch(() => null);
  if (!listing) notFound();

  const pickupEnd = listing.pickupEnd.toISOString();
  const available = listing.status === "LIVE" && listing.quantityLeft > 0 && listing.pickupEnd > new Date();

  return (
    <div className="mx-auto max-w-lg px-4 pb-10 pt-4 lg:pt-10">
      <Link href={`/shop/${listing.shop.id}`} className="mb-4 inline-flex items-center gap-1.5 text-sm font-bold text-muted hover:text-ink">
        <ArrowLeft className="h-4 w-4" /> Back to {listing.shop.name}
      </Link>

      <div className="cb-card overflow-hidden">
        <div className="relative bg-tint px-5 pb-5 pt-6">
          <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-tint-2" />
          <span className="relative inline-flex rounded-full bg-brand px-2.5 py-1 text-xs font-extrabold text-white">
            -{discountPct(listing.originalPrice, listing.price)}%
          </span>
          <h1 className="relative mt-3 text-2xl font-extrabold tracking-[-0.03em] text-ink">{listing.title}</h1>
          <div className="relative mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-brand">{formatPKR(listing.price)}</span>
            <span className="text-sm text-faint line-through">{formatPKR(listing.originalPrice)}</span>
          </div>
        </div>

        <div className="space-y-3 p-5">
          <div className="flex items-start gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-2xl bg-brand-soft text-brand"><Store className="h-4 w-4" /></span>
            <div>
              <p className="text-sm font-bold text-ink">{listing.shop.name}</p>
              <p className="flex items-center gap-1 text-xs text-muted"><MapPin className="h-3 w-3" /> {listing.shop.address}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
            <span>Pick up before <b className="text-ink">{formatTime(pickupEnd)}</b></span>
            <CountdownTimer until={pickupEnd} label="ends in" />
            {available && <span className="rounded-full bg-ok-soft px-2 py-0.5 font-bold text-ok">{listing.quantityLeft} left</span>}
          </div>
          {listing.description && <p className="text-sm text-muted">{listing.description}</p>}

          <div className="border-t border-line pt-4">
            {available ? (
              <ReserveForm listingId={listing.id} price={listing.price} maxQty={listing.quantityLeft} />
            ) : (
              <div className="rounded-2xl bg-paper p-4 text-center">
                <p className="font-extrabold text-ink">This one is gone</p>
                <p className="mt-1 text-sm text-muted">It sold out or pickup time is over.</p>
                <Link href={`/shop/${listing.shop.id}`} className="btn-primary mt-4 w-full">See other items</Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
