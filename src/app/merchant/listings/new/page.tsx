"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { discountPct, formatPKR } from "@/lib/utils";

export default function NewListingPage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [originalPrice, setOriginalPrice] = useState("");
  const [price, setPrice] = useState("");
  const [quantity, setQuantity] = useState("");
  const [pickupUntil, setPickupUntil] = useState(""); // "HH:MM" from the time input
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Live discount: only shown when both prices make sense
  const orig = Number(originalPrice);
  const now = Number(price);
  const showDiscount = orig > 0 && now > 0 && now <= orig;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    // Turn "21:30" into today's date at 21:30 (in the browser's local time)
    const [h, m] = pickupUntil.split(":").map(Number);
    const end = new Date();
    end.setHours(h, m, 0, 0);

    setLoading(true);
    try {
      const res = await fetch("/api/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          originalPrice: orig,
          price: now,
          quantity: Number(quantity),
          pickupEnd: end.toISOString(),
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Something went wrong. Please try again.");
        setLoading(false);
        return;
      }

      // Success: go to the merchant's listings page
      router.push("/merchant/listings");
      router.refresh();
    } catch {
      setError("Could not reach the server. Please try again.");
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-3xl font-extrabold tracking-[-0.03em] text-ink">
        Post leftover items
      </h1>
      <p className="mt-1 text-muted">
        List what is left before closing and let customers reserve it.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* Form */}
        <form onSubmit={handleSubmit} className="cb-card space-y-4 p-6">
          {error && (
            <div className="rounded-2xl bg-warn-soft p-3 text-sm text-warn">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="title" className="label">Item name</label>
            <input
              id="title"
              required
              placeholder="e.g. Mixed pastry box"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="input"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="original" className="label">Original price (Rs)</label>
              <input
                id="original"
                type="number"
                min={1}
                required
                placeholder="500"
                value={originalPrice}
                onChange={(e) => setOriginalPrice(e.target.value)}
                className="input"
              />
            </div>
            <div>
              <label htmlFor="price" className="label">Your price (Rs)</label>
              <input
                id="price"
                type="number"
                min={1}
                required
                placeholder="250"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="input"
              />
            </div>
          </div>

          {/* Live discount */}
          {showDiscount && (
            <span className="inline-block rounded-full bg-brand-soft px-3 py-1 text-sm font-semibold text-brand-ink">
              -{discountPct(orig, now)}% off · customers save {formatPKR(orig - now)}
            </span>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="quantity" className="label">Quantity</label>
              <input
                id="quantity"
                type="number"
                min={1}
                max={100}
                required
                placeholder="5"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="input"
              />
            </div>
            <div>
              <label htmlFor="pickup" className="label">Pickup until (today)</label>
              <input
                id="pickup"
                type="time"
                required
                value={pickupUntil}
                onChange={(e) => setPickupUntil(e.target.value)}
                className="input"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Posting...
                </span>
              ) : (
                "Post item"
              )}
            </button>
            <button
              type="button"
              onClick={() => router.push("/merchant/listings")}
              className="btn-ghost"
            >
              Cancel
            </button>
          </div>
        </form>

        {/* Preview of how the deal will look */}
        <div className="cb-card h-fit bg-tint p-6">
          <p className="text-sm font-semibold text-muted">Preview</p>
          <h2 className="mt-2 text-xl font-extrabold tracking-[-0.03em] text-ink">
            {title || "Your item name"}
          </h2>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-brand">
              {now > 0 ? formatPKR(now) : "Rs --"}
            </span>
            {orig > 0 && (
              <span className="text-sm text-faint line-through">{formatPKR(orig)}</span>
            )}
          </div>
          <p className="mt-2 text-sm text-muted">
            {quantity ? `${quantity} available` : "Quantity not set"}
            {pickupUntil && ` · pickup until ${pickupUntil}`}
          </p>
        </div>
      </div>
    </main>
  );
}