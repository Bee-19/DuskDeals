import Link from "next/link";
import { redirect } from "next/navigation";
import { ListChecks, ClipboardList, BarChart3, Store } from "lucide-react";
import { requireRole } from "@/server/services/authService";
import { getMyShop } from "@/server/services/shopService";
import { getDashboardStats } from "@/server/services/dashboardService";
import { formatPKR } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function MerchantDashboardPage() {
  const user = await requireRole("MERCHANT");

  // No shop yet = send them to set one up first
  const shop = await getMyShop(user.id);
  if (!shop) redirect("/merchant/shop");

  const stats = await getDashboardStats(shop.id);

  const cards = [
    { label: "Live listings tonight", value: String(stats.liveListings) },
    { label: "Orders waiting for pickup", value: String(stats.reservedOrders) },
    { label: "Earned this week", value: formatPKR(stats.earnedThisWeek) },
  ];

  const links = [
    { href: "/merchant/listings", label: "Listings", hint: "Post or edit tonight's deals", Icon: ListChecks },
    { href: "/merchant/orders", label: "Orders", hint: "Enter pickup codes", Icon: ClipboardList },
    { href: "/merchant/reports", label: "Reports", hint: "Your last 7 days", Icon: BarChart3 },
    { href: "/merchant/shop", label: "Shop details", hint: "Name, location, closing time", Icon: Store },
  ];

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-3xl font-extrabold tracking-[-0.03em] text-ink">{shop.name}</h1>
      <p className="mt-1 text-muted">Here is how tonight is going.</p>

      {/* 3 stat cards */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {cards.map((c) => (
          <div key={c.label} className="cb-card p-6">
            <p className="text-sm text-muted">{c.label}</p>
            <p className="mt-2 text-3xl font-extrabold tracking-[-0.03em] text-ink">{c.value}</p>
          </div>
        ))}
      </div>

      {/* Quick links */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {links.map(({ href, label, hint, Icon }) => (
          <Link key={href} href={href} className="cb-card block p-5 transition hover:shadow-lg">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-soft text-brand-ink">
              <Icon className="h-5 w-5" />
            </span>
            <p className="mt-3 font-extrabold text-ink">{label}</p>
            <p className="text-sm text-muted">{hint}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}