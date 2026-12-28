
import { requireRole } from "@/server/services/authService";
import NearbyMapLoader from "@/components/browse/NearbyMapLoader";

export const dynamic = "force-dynamic";

export default async function MapPage() {
  await requireRole("CUSTOMER");

  return (
    <main>
      <section className="bg-tint">
        <div className="mx-auto max-w-6xl px-4 py-8">
          <h1 className="text-3xl font-extrabold tracking-[-0.03em] text-ink">
            Deals near you
          </h1>

          <p className="mt-1 text-muted">
            Tap a pin to see the shop and its cheapest deal.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-8">
        <NearbyMapLoader />
      </div>
    </main>
  );
}
