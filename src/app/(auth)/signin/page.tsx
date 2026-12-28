"use client";
// OWNER: Batool | FR-1 Sign in | Sprint 1

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthCard, btnCls, inputCls } from "@/components/ui/AuthCard";
import GoogleButton from "@/components/auth/GoogleButton";
import { createClient } from "@/lib/supabase/client";

/** Only allow redirects inside our own site ("/orders" yes, "https://evil.com" or "//evil.com" no). */
function safeNext(next: string | null) {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : null;
}

function friendlyError(message: string) {
  const m = message.toLowerCase();
  if (m.includes("not confirmed")) return "Please verify your email first. Check your inbox for the link.";
  if (m.includes("invalid login")) return "Wrong email or password.";
  return message;
}

function SignInForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) {
      setError(friendlyError(error.message));
      setLoading(false);
      return;
    }

    // Logged in. Ask our own API for the role to decide where to go.
    let target = "/";
    const next = safeNext(params.get("next"));
    if (next) {
      target = next;
    } else {
      const res = await fetch("/api/me");
      const me = res.ok ? await res.json() : null;
      if (!me?.role) target = "/role";
      else if (me.role === "MERCHANT") target = "/merchant";
    }

    router.push(target);
    router.refresh();
  }

  return (
    <AuthCard title="Welcome back" subtitle="Sign in to grab tonight's deals">
      {params.get("reset") && (
        <p className="mb-3 rounded-2xl bg-ok-soft px-3 py-2 text-xs font-semibold text-ok">Password updated. Sign in with the new one.</p>
      )}
      <form onSubmit={onSubmit} className="space-y-3">
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" type="email" required autoComplete="email" className={inputCls} placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <input id="password" type="password" required autoComplete="current-password" className={inputCls} placeholder="Your password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>

        {error && <p role="alert" className="rounded-2xl bg-warn-soft px-3 py-2 text-xs font-semibold text-warn">{error}</p>}

        <button type="submit" disabled={loading} className={btnCls}>{loading ? "Signing in..." : "Sign in"}</button>
        <div className="text-right">
          <Link href="/forgot-password" className="text-xs font-bold text-brand">Forgot password?</Link>
        </div>
      </form>

      <div className="my-4 flex items-center gap-3 text-xs text-faint">
        <span className="h-px flex-1 bg-line" /> or <span className="h-px flex-1 bg-line" />
      </div>
      <GoogleButton />

      <p className="mt-5 text-center text-sm text-muted">
        New here? <Link href="/signup" className="font-bold text-brand">Create account</Link>
      </p>
    </AuthCard>
  );
}

// useSearchParams must sit inside <Suspense> or `next build` fails.
export default function Page() {
  return (
    <Suspense>
      <SignInForm />
    </Suspense>
  );
}
