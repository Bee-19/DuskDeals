"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { AuthCard, btnCls } from "@/components/ui/AuthCard";

// How long the Resend button stays disabled after sending
const COOLDOWN_SECONDS = 30;

function VerifyEmailContent() {
  const supabase = createClient();

  // Read the email from the URL: /verify-email?email=...
  const searchParams = useSearchParams();
  const email = searchParams.get("email") ?? "";

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(0);

  // Count down one second at a time until the button is enabled again
  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setTimeout(() => setSecondsLeft(secondsLeft - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  async function handleResend() {
    setError("");
    setMessage("");
    setLoading(true);

    // Ask Supabase to send the confirmation email again
    const { error: resendError } = await supabase.auth.resend({
      type: "signup",
      email,
      options: { emailRedirectTo: `${location.origin}/auth/callback` },
    });

    setLoading(false);

    if (resendError) {
      const m = resendError.message.toLowerCase();
      setError(
        m.includes("rate limit") || m.includes("too many")
          ? "Too many attempts. Please wait a minute and try again."
          : "Could not resend the email. Please try again."
      );
      return;
    }

    // Success: show a message and start the 30 second wait
    setMessage("Email sent again. Please check your inbox.");
    setSecondsLeft(COOLDOWN_SECONDS);
  }

  // If someone opens this page without an email in the URL
  if (!email) {
    return (
      <AuthCard
        title="Check your email"
        subtitle="We could not find your email address."
      >
        <p className="text-center text-sm text-muted">
          Please{" "}
          <Link href="/signup" className="font-semibold text-brand">
            sign up
          </Link>{" "}
          again to get a new link.
        </p>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Check your email"
      subtitle={`We sent a link to ${email}`}
    >
      <div className="space-y-4">
        <p className="text-sm text-muted">
          Click the link in the email to confirm your account. If you cannot
          see it, check your spam folder.
        </p>

        {/* Error box */}
        {error && (
          <div className="rounded-2xl bg-warn-soft p-3 text-sm text-warn">
            {error}
          </div>
        )}

        {/* Success box */}
        {message && (
          <div className="rounded-2xl bg-ok-soft p-3 text-sm text-ok">
            {message}
          </div>
        )}

        <button
          type="button"
          onClick={handleResend}
          disabled={loading || secondsLeft > 0}
          className={btnCls}
        >
          {loading ? (
            <span className="inline-flex items-center justify-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              Sending...
            </span>
          ) : secondsLeft > 0 ? (
            `Resend again in ${secondsLeft}s`
          ) : (
            "Resend email"
          )}
        </button>

        <p className="text-center text-sm text-muted">
          <Link href="/signin" className="font-semibold text-brand">
            Back to sign in
          </Link>
        </p>
      </div>
    </AuthCard>
  );
}

// useSearchParams must be wrapped in Suspense in Next.js 14
export default function VerifyEmailPage() {
  return (
    <Suspense fallback={null}>
      <VerifyEmailContent />
    </Suspense>
  );
}
