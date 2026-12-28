"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function GoogleButton() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleClick() {
    setLoading(true);
    setError("");

    const supabase = createClient();

    // Sends the user to Google; after login Google sends them back to /auth/callback
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${location.origin}/auth/callback` },
    });

    // If it worked, the browser leaves this page, so we only handle the failure case
    if (error) {
      setError(error.message);
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={handleClick}
        disabled={loading}
        className="btn-ghost flex w-full items-center justify-center gap-2 disabled:opacity-60"
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          // Blue "G" (Google's brand blue)
          <span className="text-lg font-extrabold" style={{ color: "#4285F4" }}>
            G
          </span>
        )}
        {loading ? "Redirecting to Google..." : "Continue with Google"}
      </button>

      {/* Error box */}
      {error && (
        <div className="rounded-2xl bg-warn-soft px-4 py-3 text-sm text-warn">
          {error}
        </div>
      )}
    </div>
  );
}

// Default export too, so both `import GoogleButton from ...` and `import { GoogleButton } from ...` work
export default GoogleButton;