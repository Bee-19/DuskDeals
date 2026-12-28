"use client";
// OWNER: Nouman - edit display name on /profile
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2 } from "lucide-react";

export default function ProfileForm({ initialName }: { initialName: string }) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    try {
      const res = await fetch("/api/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Could not save");
      setMsg({ ok: true, text: "Saved" });
      router.refresh();
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : "Could not save" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={save}>
      <label className="label" htmlFor="name">Your name</label>
      <div className="flex gap-2">
        <input id="name" className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} />
        <button disabled={loading || name.trim() === initialName} className="btn-primary h-auto shrink-0 px-4">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save"}
        </button>
      </div>
      {msg && (
        <p className={msg.ok ? "mt-2 flex items-center gap-1 text-xs font-bold text-ok" : "mt-2 text-xs font-bold text-warn"}>
          {msg.ok && <Check className="h-3.5 w-3.5" />} {msg.text}
        </p>
      )}
    </form>
  );
}
