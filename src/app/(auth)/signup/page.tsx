// OWNER: Munazza | FR-1 Sign up | Sprint 1
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { AuthCard, inputCls, btnCls } from "@/components/ui/AuthCard";
import GoogleButton from "@/components/auth/GoogleButton";

// Turn Supabase's technical errors into friendly messages
function friendlyError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("already registered")) {
    return "This email already has an account. Please sign in instead.";
  }
  if (m.includes("password")) {
    return "Your password is too weak. Please use at least 8 characters.";
  }
  if (m.includes("rate limit") || m.includes("too many")) {
    return "Too many attempts. Please wait a minute and try again.";
  }
  if (m.includes("invalid") && m.includes("email")) {
    return "Please enter a valid email address.";
  }
  return "Something went wrong. Please try again.";
}

export default function SignUpPage() {
  const router = useRouter();
  const supabase = createClient();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    // Simple checks before calling Supabase
    if (!name.trim()) return setError("Please enter your name.");
    if (password.length < 8) {
      return setError("Password must be at least 8 characters.");
    }

    setLoading(true);

    // Create the account. The name is saved as full_name in the user's metadata.
    const { data, error: signUpError } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { full_name: name.trim() },
        emailRedirectTo: `${location.origin}/auth/callback`,
      },
    });

    if (signUpError) {
      setError(friendlyError(signUpError.message));
      setLoading(false);
      return;
    }

    // Supabase returns a user with no identities when the email already exists
    // (it does this to avoid leaking which emails are registered)
    if (data.user && data.user.identities?.length === 0) {
      setError("This email already has an account. Please sign in instead.");
      setLoading(false);
      return;
    }

    // Success: ask the user to check their inbox
    router.push(`/verify-email?email=${encodeURIComponent(email.trim())}`);
  }

  return (
    <AuthCard
      title="Create your account"
      subtitle="Save food, save money. It takes a minute."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Error box */}
        {error && (
          <div className="rounded-2xl bg-warn-soft p-3 text-sm text-warn">
            {error}
          </div>
        )}

        <div>
          <label htmlFor="name" className="label">
            Name
          </label>
          <input
            id="name"
            type="text"
            required
            autoComplete="name"
            placeholder="Your full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputCls}
          />
        </div>

        <div>
          <label htmlFor="email" className="label">
            Email
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputCls}
          />
        </div>

        <div>
          <label htmlFor="password" className="label">
            Password
          </label>
          <input
            id="password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            placeholder="At least 8 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputCls}
          />
        </div>

        <button type="submit" disabled={loading} className={btnCls}>
          {loading ? (
            <span className="inline-flex items-center justify-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              Creating account...
            </span>
          ) : (
            "Sign up"
          )}
        </button>
      </form>

      {/* "or" divider */}
      <div className="my-5 flex items-center gap-3 text-sm text-faint">
        <div className="h-px flex-1 bg-line" />
        or
        <div className="h-px flex-1 bg-line" />
      </div>

      <GoogleButton />

      <p className="mt-5 text-center text-sm text-muted">
        Already have an account?{" "}
        <Link href="/signin" className="font-semibold text-brand">
          Sign in
        </Link>
      </p>
    </AuthCard>
  );
}