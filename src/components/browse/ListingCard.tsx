import Link from "next/link";
import type { ListingCard as ListingCardType } from "@/types";
import { formatPKR, discountPct } from "@/lib/utils";
import { CountdownTimer } from "@/components/ui/CountdownTimer";

// One deal card. The whole card links to the shop page.
export default function ListingCard({ listing }: { listing: ListingCardType }) {
  const pct = discountPct(listing.originalPrice, listing.price);

  return (
    <Link
      href={`/shop/${listing.shop.id}`}
      className="cb-card block p-5 transition hover:-translate-y-0.5"
    >
      <p className="text-sm text-muted">{listing.shop.name}</p>
      <h3 className="mt-1 text-lg font-extrabold tracking-[-0.03em] text-ink">
        {listing.title}
      </h3>

      {/* Price + crossed original price */}
      <div className="mt-3 flex items-baseline gap-2">
        <span className="text-xl font-extrabold text-brand">
          {formatPKR(listing.price)}
        </span>
        <span className="text-sm text-faint line-through">
          {formatPKR(listing.originalPrice)}
        </span>
      </div>

      {/* Pills */}
      <div className="mt-3 flex flex-wrap gap-2">
        <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand-ink">
          -{pct}%
        </span>
        <span className="rounded-full bg-ok-soft px-3 py-1 text-xs font-semibold text-ok">
          {listing.quantityLeft} left
        </span>
        {listing.distanceKm !== undefined && (
          <span className="rounded-full bg-tint px-3 py-1 text-xs text-muted">
            {listing.distanceKm.toFixed(1)} km
          </span>
        )}
      </div>

      <div className="mt-3 text-sm text-muted">
        <CountdownTimer until={listing.pickupEnd} />
      </div>
    </Link>
  );
}