
import { Suspense } from "react";
import { requireRole } from "@/server/services/authService";
import { searchListings } from "@/server/services/browseService";
import FilterBar from "@/components/browse/FilterBar";
import ListingCard from "@/components/browse/ListingCard";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function CustomerHomePage({
  searchParams,
}: {
  searchParams: {
    q?: string;
    category?: string;
    maxPrice?: string;
  };
}) {
  await requireRole("CUSTOMER");

  const listings = await searchListings({
    q: searchParams.q,
    category: searchParams.category,
    maxPrice: searchParams.maxPrice
      ? Number(searchParams.maxPrice)
      : undefined,
  });

  return (
    <main>
      {/* Welcome section */}
      <section className="bg-tint">
        <div className="mx-auto max-w-6xl px-4 py-10">
          <p className="text-sm font-bold text-brand">
            Welcome to ClosingBite
          </p>

          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-ink">
            Good food. Better prices.
          </h1>

          <p className="mt-2 text-muted">
            Discover fresh deals from shops near you.
          </p>

          <Link
            href="/map"
            className="mt-5 inline-block rounded-full bg-brand px-5 py-3 text-sm font-bold text-white"
          >
            Explore nearby shops
          </Link>
        </div>
      </section>

      {/* Main browsing section */}
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">

          {/* Left sidebar: Filters */}
          <aside className="lg:col-span-1">
            <Suspense
              fallback={
                <div className="cb-card p-5">
                  Loading filters...
                </div>
              }
            >
              <FilterBar />
            </Suspense>
          </aside>

          {/* Right section: Available deals */}
          <section className="min-w-0 lg:col-span-3">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-extrabold text-ink">
                Available deals
              </h2>

              <span className="text-sm text-muted">
                {listings.length} deals
              </span>
            </div>

            {/* Empty state */}
            {listings.length === 0 ? (
              <div className="cb-card p-8 text-center">
                <h3 className="font-bold text-ink">
                  No deals found
                </h3>

                <p className="mt-2 text-sm text-muted">
                  Try changing your search or filters.
                </p>
              </div>
            ) : (
              /* Listing grid */
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {listings.map((listing) => (
                  <ListingCard
                    key={listing.id}
                    listing={listing}
                  />
                ))}
              </div>
            )}
          </section>

        </div>
      </div>
    </main>
  );
}
