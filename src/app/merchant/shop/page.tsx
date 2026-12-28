import { requireRole } from "@/server/services/authService";
import { getMyShop } from "@/server/services/shopService";
import { ShopForm } from "@/components/merchant/ShopForm";

export const dynamic = "force-dynamic";

export default async function MerchantShopPage() {
  const user = await requireRole("MERCHANT");

  // null if this merchant hasn't created a shop yet
  const shop = await getMyShop(user.id);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-3xl font-extrabold tracking-[-0.03em] text-ink">
        {shop ? "Edit your shop" : "Set up your shop"}
      </h1>
      <p className="mt-1 text-muted">
        Customers will see these details and find you on the map.
      </p>

      <div className="mt-6">
        <ShopForm shop={shop} />
      </div>
    </main>
  );
}