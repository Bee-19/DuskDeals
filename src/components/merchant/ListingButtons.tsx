"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

// "Sold out" button on one listing card
export function SoldOutButton({ id }: { id: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleClick() {
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`/api/listings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "soldOut" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong. Please try again.");
        return;
      }
      router.refresh(); // reload the server page so the badge updates
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      {error && (
        <div className="mb-2 rounded-2xl bg-warn-soft p-3 text-sm text-warn">{error}</div>
      )}
      <button type="button" onClick={handleClick} disabled={loading} className="btn-ghost w-full">
        {loading ? (
          <span className="inline-flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            Updating...
          </span>
        ) : (
          "Sold out"
        )}
      </button>
    </div>
  );
}

// "Close shop for tonight" button (asks for confirmation first)
export function CloseShopButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleClick() {
    // Confirm first, because this closes every live listing
    const ok = window.confirm(
      "Close your shop for tonight? All live listings will be closed."
    );
    if (!ok) return;

    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/listings/close", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong. Please try again.");
        return;
      }
      router.refresh();
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      {error && (
        <div className="mb-2 rounded-2xl bg-warn-soft p-3 text-sm text-warn">{error}</div>
      )}
      <button type="button" onClick={handleClick} disabled={loading} className="btn-ghost">
        {loading ? (
          <span className="inline-flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            Closing...
          </span>
        ) : (
          "Close shop for tonight"
        )}
      </button>
    </div>
  );
}
// "Open shop again" button: brings back CLOSED listings that still have stock and time left
export function ReopenShopButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleClick() {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/listings/reopen", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong. Please try again.");
        return;
      }
      router.refresh();
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      {error && (
        <div className="mb-2 rounded-2xl bg-warn-soft p-3 text-sm text-warn">{error}</div>
      )}
      <button type="button" onClick={handleClick} disabled={loading} className="btn-ghost">
        {loading ? (
          <span className="inline-flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            Opening...
          </span>
        ) : (
          "Open shop again"
        )}
      </button>
    </div>
  );
}
