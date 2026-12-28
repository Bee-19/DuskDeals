"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

// Pause / Resume button on one template
export function TemplateToggle({ id, active }: { id: string; active: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleClick() {
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`/api/templates/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !active }), // flip the current value
      });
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
      <button type="button" onClick={handleClick} disabled={loading} className="btn-ghost w-full">
        {loading ? (
          <span className="inline-flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            Saving...
          </span>
        ) : active ? (
          "Pause"
        ) : (
          "Resume"
        )}
      </button>
    </div>
  );
}

// Form to add a new daily template
export function TemplateForm() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [originalPrice, setOriginalPrice] = useState("");
  const [price, setPrice] = useState("");
  const [quantity, setQuantity] = useState("");
  const [startTime, setStartTime] = useState("");
  const [pickupEndTime, setPickupEndTime] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          originalPrice: Number(originalPrice),
          price: Number(price),
          quantity: Number(quantity),
          startTime, // "HH:MM" from the time input
          pickupEndTime,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong. Please try again.");
        return;
      }

      // Success: clear the form and reload the list
      setTitle("");
      setOriginalPrice("");
      setPrice("");
      setQuantity("");
      setStartTime("");
      setPickupEndTime("");
      router.refresh();
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="cb-card space-y-4 p-6">
      <h2 className="text-xl font-extrabold tracking-[-0.03em] text-ink">Add a template</h2>

      {error && (
        <div className="rounded-2xl bg-warn-soft p-3 text-sm text-warn">{error}</div>
      )}

      <div>
        <label htmlFor="t-title" className="label">Item name</label>
        <input
          id="t-title"
          required
          placeholder="e.g. Mixed pastry box"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="input"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="t-original" className="label">Original price (Rs)</label>
          <input
            id="t-original"
            type="number"
            min={1}
            required
            value={originalPrice}
            onChange={(e) => setOriginalPrice(e.target.value)}
            className="input"
          />
        </div>
        <div>
          <label htmlFor="t-price" className="label">Your price (Rs)</label>
          <input
            id="t-price"
            type="number"
            min={1}
            required
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="input"
          />
        </div>
      </div>

      <div>
        <label htmlFor="t-qty" className="label">Quantity</label>
        <input
          id="t-qty"
          type="number"
          min={1}
          max={100}
          required
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          className="input"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="t-start" className="label">Post at</label>
          <input
            id="t-start"
            type="time"
            required
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            className="input"
          />
        </div>
        <div>
          <label htmlFor="t-end" className="label">Pickup until</label>
          <input
            id="t-end"
            type="time"
            required
            value={pickupEndTime}
            onChange={(e) => setPickupEndTime(e.target.value)}
            className="input"
          />
        </div>
      </div>

      <button type="submit" disabled={loading} className="btn-primary">
        {loading ? (
          <span className="inline-flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            Saving...
          </span>
        ) : (
          "Save template"
        )}
      </button>
    </form>
  );
}
