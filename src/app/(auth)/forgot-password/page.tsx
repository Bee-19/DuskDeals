"use client";
// OWNER: Batool | FR-1 Password reset | Sprint 1
import { useState } from "react";
import Link from "next/link";
import { MailCheck } from "lucide-react";
import { AuthCard, btnCls, inputCls } from "@/components/ui/AuthCard";
import { createClient } from "@/lib/supabase/client";

export default function Page() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const { error } = await createClient().auth.resetPasswordForEmail(email.trim(), {
      // Go through /auth/callback first: it swaps the code in the link for a session
      redirectTo: `${location.origin}/auth/callback?next=/reset-password`,
    });
    setLoading(false);
    if (error) return setError(error.message);
    setSent(true);
  }

  if (sent) {
    return (
      <AuthCard title="Check your email">
        <div className="text-center">
          <MailCheck className="mx-auto h-10 w-10 text-brand" />
          <p className="mt-3 text-sm text-muted">
            If <b className="text-ink">{email}</b> has an account, we sent a link to reset the password.
          </p>
          <Link href="/signin" className="mt-5 inline-block text-sm font-bold text-brand">Back to sign in</Link>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Forgot password?" subtitle="Enter your email and we'll send you a reset link.">
      <form onSubmit={onSubmit} className="space-y-3">
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" type="email" required autoComplete="email" className={inputCls} placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        {error && <p role="alert" className="rounded-2xl bg-warn-soft px-3 py-2 text-xs font-semibold text-warn">{error}</p>}
        <button type="submit" disabled={loading} className={btnCls}>{loading ? "Sending..." : "Send reset link"}</button>
      </form>
      <p className="mt-5 text-center text-sm text-muted">
        <Link href="/signin" className="font-bold text-brand">Back to sign in</Link>
      </p>
    </AuthCard>
  );
}
