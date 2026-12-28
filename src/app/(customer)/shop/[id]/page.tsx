// OWNER: Batool | FR-4 Shop page
import Link from "next/link";
import { notFound } from "next/navigation";
import { Clock, MapPin, Navigation } from "lucide-react";
import { CountdownTimer } from "@/components/ui/CountdownTimer";
import { getShopPage } from "@/server/services/browseService";
import { discountPct, formatPKR } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ShopPage({ params }: { params: { id: string } }) {
  const data = await getShopPage(params.id);
  if (!data) notFound();
  const { shop, listings } = data;

  return (
    <div className="mx-auto max-w-3xl px-4 pb-10 pt-4 lg:pt-8">
      {/* peach header */}
      <div className="relative overflow-hidden rounded-4xl bg-tint p-6">
        <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-tint-2" />
        <span className="relative inline-flex rounded-full bg-brand px-2.5 py-1 text-xs font-extrabold text-white">{shop.category}</span>
        <h1 className="relative mt-3 text-2xl font-extrabold tracking-[-0.03em]">{shop.name}</h1>
        <div className="relative mt-2 space-y-1 text-sm text-muted">
          <p className="flex items-center gap-1.5"><MapPin className="h-4 w-4 flex-none" /> {shop.address}</p>
          {shop.closingTime && <p className="flex items-center gap-1.5"><Clock className="h-4 w-4 flex-none" /> Closes at {shop.closingTime}</p>}
        </div>
        <a
          href={`https://www.openstreetmap.org/?mlat=${shop.lat}&mlon=${shop.lng}#map=17/${shop.lat}/${shop.lng}`}
          target="_blank"
          rel="noopener noreferrer"
          className="relative mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-brand-ink"
        >
          <Navigation className="h-4 w-4" /> See on map
        </a>
      </div>

      <h2 className="mb-3 mt-6 text-sm font-extrabold uppercase tracking-wider text-muted">Live deals ({listings.length})</h2>

      {listings.length === 0 ? (
        <div className="cb-card px-6 py-12 text-center">
          <p className="text-base font-extrabold">Nothing live right now</p>
          <p className="mt-1 text-sm text-muted">This shop posts deals close to closing time. Check back later.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {listings.map((l) => (
            <li key={l.id} className="cb-card flex items-center gap-4 p-4">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="truncate text-base font-extrabold tracking-[-0.02em]">{l.title}</h3>
                  <span className="flex-none rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-extrabold text-brand-ink">
                    -{discountPct(l.originalPrice, l.price)}%
                  </span>
                </div>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-lg font-extrabold">{formatPKR(l.price)}</span>
                  <span className="text-sm text-faint line-through">{formatPKR(l.originalPrice)}</span>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-ok-soft px-2 py-0.5 text-[11px] font-bold text-ok">{l.quantityLeft} left</span>
                  <CountdownTimer until={l.pickupEnd} />
                </div>
              </div>
              <Link href={`/reserve/${l.id}`} className="btn-primary flex-none">Reserve</Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
