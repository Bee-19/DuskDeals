import { redirect } from "next/navigation";
import { requireRole } from "@/server/services/authService";
import { getMyShop } from "@/server/services/shopService";
import { getShopOrders } from "@/server/services/orderService";
import { OrdersBoard } from "@/components/orders/OrdersBoard";

export const dynamic = "force-dynamic";

export default async function MerchantOrdersPage() {
  const user = await requireRole("MERCHANT");

  // Orders belong to a shop, so the merchant must create one first
  const shop = await getMyShop(user.id);
  if (!shop) redirect("/merchant/shop");

  const orders = await getShopOrders(shop.id);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-3xl font-extrabold tracking-[-0.03em] text-ink">Tonight&apos;s orders</h1>
      <p className="mt-1 text-muted">
        Ask the customer for their pickup code, enter it, and hand over the food.
      </p>

      <div className="mt-6">
        <OrdersBoard initialOrders={orders} />
      </div>
    </main>
  );
}