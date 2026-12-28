import { redirect } from "next/navigation";
import { requireRole } from "@/server/services/authService";
import { getMyShop } from "@/server/services/shopService";
import { getShopReport } from "@/server/services/reportService";
import { formatPKR } from "@/lib/utils";

export const dynamic = "force-dynamic";

// "2026-12-18" -> "Fri"
function dayName(day: string) {
  return new Date(`${day}T00:00:00Z`).toLocaleDateString("en-US", {
    weekday: "short",
    timeZone: "UTC",
  });
}

export default async function MerchantReportsPage() {
  const user = await requireRole("MERCHANT");

  const shop = await getMyShop(user.id);
  if (!shop) redirect("/merchant/shop");

  const report = await getShopReport(shop.id);

  // The tallest bar is 100%; the others are scaled against it
  const maxEarned = Math.max(...report.last7Days.map((d) => d.earned), 1);

  const stats = [
    { label: "Orders completed", value: String(report.totalOrders) },
    { label: "Items saved from waste", value: String(report.itemsSaved) },
    { label: "Earned", value: formatPKR(report.earned) },
  ];

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-3xl font-extrabold tracking-[-0.03em] text-ink">Your report</h1>
      <p className="mt-1 text-muted">The last 7 days of collected orders.</p>

      {/* 3 stat cards */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="cb-card p-6">
            <p className="text-sm text-muted">{s.label}</p>
            <p className="mt-2 text-3xl font-extrabold tracking-[-0.03em] text-ink">{s.value}</p>
          </div>
        ))}
      </div>

      {/* 7-day bar chart made of plain divs */}
      <div className="cb-card mt-6 p-6">
        <h2 className="text-lg font-extrabold tracking-[-0.03em] text-ink">Earnings per day</h2>

        {report.totalOrders === 0 && (
          <p className="mt-2 text-sm text-muted">
            No collected orders yet. Your chart will fill in as customers pick up their food.
          </p>
        )}

        <div className="mt-6 flex h-56 items-end gap-2 sm:gap-4">
          {report.last7Days.map((d) => {
            const pct = (d.earned / maxEarned) * 100;
            return (
              <div key={d.day} className="flex h-full flex-1 flex-col items-center justify-end">
                <p className="mb-1 text-xs font-bold text-ink">{d.earned > 0 ? formatPKR(d.earned) : ""}</p>
                {/* Bar height = share of the best day. Empty days get a thin stub. */}
                <div
                  className={d.earned > 0 ? "w-full rounded-t-2xl bg-brand" : "w-full rounded-t-2xl bg-tint-2"}
                  style={{ height: `${Math.max(pct, 3)}%` }}
                />
              </div>
            );
          })}
        </div>

        {/* Labels under the bars */}
        <div className="mt-2 flex gap-2 sm:gap-4">
          {report.last7Days.map((d) => (
            <div key={d.day} className="flex-1 text-center">
              <p className="text-xs font-bold text-ink">{dayName(d.day)}</p>
              <p className="text-xs text-faint">
                {d.orders} {d.orders === 1 ? "order" : "orders"}
              </p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}