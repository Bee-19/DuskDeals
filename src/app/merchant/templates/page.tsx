import Link from "next/link";
import { requireRole } from "@/server/services/authService";
import { getMyShop } from "@/server/services/shopService";
import { getTemplateRows } from "@/server/services/templateService";
import { formatPKR } from "@/lib/utils";
import { TemplateForm, TemplateToggle } from "@/components/merchant/TemplateControls";

export const dynamic = "force-dynamic";

export default async function TemplatesPage() {
  const user = await requireRole("MERCHANT");

  const shop = await getMyShop(user.id);
  if (!shop) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="cb-card p-6 text-center">
          <p className="text-muted">You need to create your shop before adding templates.</p>
          <Link href="/merchant" className="btn-primary mt-4 inline-block">
            Go to dashboard
          </Link>
        </div>
      </main>
    );
  }

  const templates = await getTemplateRows(shop.id);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-3xl font-extrabold tracking-[-0.03em] text-ink">Daily templates</h1>
      <p className="mt-1 text-muted">
        A template posts the same item automatically every day at the time you choose.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Add form */}
        <div className="lg:col-span-1">
          <TemplateForm />
        </div>

        {/* Template list */}
        <div className="lg:col-span-2">
          {templates.length === 0 && (
            <div className="cb-card p-6 text-center text-muted">
              No templates yet. Add your first one using the form.
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            {templates.map((t) => (
              <div key={t.id} className="cb-card flex flex-col gap-3 p-5">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-lg font-extrabold tracking-[-0.03em] text-ink">{t.title}</h2>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      t.active ? "bg-ok-soft text-ok" : "bg-tint-2 text-muted"
                    }`}
                  >
                    {t.active ? "ACTIVE" : "PAUSED"}
                  </span>
                </div>

                <div className="flex items-baseline gap-2">
                  <span className="text-xl font-extrabold text-brand">{formatPKR(t.price)}</span>
                  <span className="text-sm text-faint line-through">{formatPKR(t.originalPrice)}</span>
                </div>

                <p className="text-sm text-muted">
                  {t.quantity} items · posts at {t.startTime} · pickup until {t.pickupEndTime}
                </p>

                <TemplateToggle id={t.id} active={t.active} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}