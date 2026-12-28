"use client";
// OWNER: Batool | FR-1 Password reset | Sprint 1
// The email link brings the user here already signed in with a short "recovery" session.
import { useState } from "react";
import { useRouter } from "next/navigation";
import { AuthCard, btnCls, inputCls } from "@/components/ui/AuthCard";
import { createClient } from "@/lib/supabase/client";

export default function Page() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < 8) return setError("Password must be at least 8 characters.");
    if (password !== confirm) return setError("Passwords do not match.");

    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      setLoading(false);
      return setError(
        error.message.toLowerCase().includes("session")
          ? "This reset link has expired. Ask for a new one."
          : error.message
      );
    }
    // Sign out first: middleware sends logged-in users away from /signin.
    await supabase.auth.signOut();
    router.replace("/signin?reset=1");
  }

  return (
    <AuthCard title="Set a new password" subtitle="Pick something you'll remember (8+ characters).">
      <form onSubmit={onSubmit} className="space-y-3">
        <div>
          <label className="label" htmlFor="password">New password</label>
          <input id="password" type="password" required minLength={8} autoComplete="new-password" className={inputCls} value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="confirm">Confirm password</label>
          <input id="confirm" type="password" required autoComplete="new-password" className={inputCls} value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        </div>
        {error && <p role="alert" className="rounded-2xl bg-warn-soft px-3 py-2 text-xs font-semibold text-warn">{error}</p>}
        <button type="submit" disabled={loading} className={btnCls}>{loading ? "Saving..." : "Update password"}</button>
      </form>
    </AuthCard>
  );
}
