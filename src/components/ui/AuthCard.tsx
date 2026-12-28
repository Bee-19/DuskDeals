import { Leaf } from "lucide-react";

/**
 * Card used by ALL auth pages (signin, signup, verify-email, forgot/reset password, role).
 * Usage:
 *   <AuthCard title="Welcome back" subtitle="Sign in to grab tonight's deals">
 *     <input className={inputCls} /> <button className={btnCls}>Sign in</button>
 *   </AuthCard>
 */
export function AuthCard({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-tint p-4">
      <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-tint-2" />
      <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-tint-2" />
      <div className="relative w-full max-w-sm rounded-4xl bg-card p-6 shadow-lift">
        <div className="mb-5 flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-2xl bg-brand text-white"><Leaf className="h-5 w-5" /></span>
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-brand">ClosingBite</p>
            <h1 className="text-lg font-bold leading-tight text-ink">{title}</h1>
          </div>
        </div>
        {subtitle && <p className="mb-4 text-sm text-muted">{subtitle}</p>}
        {children}
      </div>
    </main>
  );
}

export const inputCls =
  "w-full rounded-2xl border border-line bg-paper px-4 py-3 text-sm text-ink outline-none placeholder:text-faint focus:border-brand focus:ring-2 focus:ring-brand/20";
export const btnCls =
  "flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-brand text-sm font-extrabold text-white active:scale-[0.98] disabled:opacity-60";
