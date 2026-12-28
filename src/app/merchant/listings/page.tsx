import Link from "next/link";
import { Plus } from "lucide-react";
import { requireRole } from "@/server/services/authService";
import { getMyShop } from "@/server/services/shopService";
import { getShopListings } from "@/server/services/listingService";
import { formatPKR, formatTime } from "@/lib/utils";
import { CountdownTimer } from "@/components/ui/CountdownTimer";
import { SoldOutButton, CloseShopButton, ReopenShopButton } from "@/components/merchant/ListingButtons";

export const dynamic = "force-dynamic";

// Badge text and colour for each status
const BADGES: Record<string, { label: string; cls: string }> = {
  LIVE: { label: "LIVE", cls: "bg-ok-soft text-ok" },
  SOLD_OUT: { label: "SOLD OUT", cls: "bg-warn-soft text-warn" },
  EXPIRED: { label: "EXPIRED", cls: "bg-tint-2 text-muted" },
  CLOSED: { label: "CLOSED", cls: "bg-tint-2 text-muted" },
};

export default async function MyListingsPage() {
  const user = await requireRole("MERCHANT");
  const shop = await getMyShop(user.id);
  if (!shop) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="cb-card p-6 text-center">
          <p className="text-muted">You need to create your shop before posting items.</p>
          <Link href="/merchant" className="btn-primary mt-4 inline-block">
            Go to dashboard
          </Link>
        </div>
      </main>
    );
  }

  // "Tonight" = pickup still going, or ended less than 12 hours ago
  const since = Date.now() - 12 * 60 * 60 * 1000;
  const all = await getShopListings(shop.id);
  const tonight = all.filter((l) => new Date(l.pickupEnd).getTime() >= since);
  const hasLive = tonight.some((l) => l.status === "LIVE");
  // Closed listings that could still be sold (stock + pickup time left)
  const canReopen = tonight.some(
    (l) => l.status === "CLOSED" && l.quantityLeft > 0 && new Date(l.pickupEnd).getTime() > Date.now()
  );

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold tracking-[-0.03em] text-ink">
            Tonight&apos;s listings
          </h1>
          <p className="mt-1 text-muted">{shop.name}</p>
        </div>
        <div className="flex flex-wrap items-start gap-3">
          {hasLive && <CloseShopButton />}
          {canReopen && <ReopenShopButton />}
          <Link href="/merchant/listings/new" className="btn-primary inline-flex items-center gap-2">
            <Plus className="h-4 w-4" />
            New
          </Link>
        </div>
      </div>

      {/* Empty state */}
      {tonight.length === 0 && (
        <div className="cb-card mt-6 p-6 text-center text-muted">
          Nothing posted tonight yet. Press &quot;New&quot; to post your first item.
        </div>
      )}

      {/* Listing cards */}
      <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {tonight.map((l) => {
          const badge = BADGES[l.status] ?? BADGES.CLOSED;
          return (
            <div key={l.id} className="cb-card flex flex-col gap-3 p-5">
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-lg font-extrabold tracking-[-0.03em] text-ink">{l.title}</h2>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${badge.cls}`}>
                  {badge.label}
                </span>
              </div>

              <div className="flex items-baseline gap-2">
                <span className="text-xl font-extrabold text-brand">{formatPKR(l.price)}</span>
                <span className="text-sm text-faint line-through">{formatPKR(l.originalPrice)}</span>
              </div>

              <p className="text-sm text-muted">
                {l.quantityLeft} left · pickup until {formatTime(l.pickupEnd)}
              </p>

              {/* Countdown only while the listing is live */}
              {l.status === "LIVE" && <CountdownTimer until={l.pickupEnd} />}

              {/* Sold out button only for live listings */}
              {l.status === "LIVE" && <SoldOutButton id={l.id} />}
            </div>
          );
        })}
      </div>
    </main>
  );
}