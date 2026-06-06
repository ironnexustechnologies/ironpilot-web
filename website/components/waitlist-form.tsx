"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, ArrowRight } from "lucide-react";

interface WaitlistFormProps {
  remaining: number;
}

export default function WaitlistForm({ remaining }: WaitlistFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [pilotType, setPilotType] = useState<"indie" | "enterprise" | "">("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!email || !email.includes("@")) {
      setError("Enter a valid email address.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, pilotType: pilotType || "indie" }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Something went wrong. Try again?");
      }

      router.push(`/thanks?member=${data.memberNumber}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="your@email.com"
          disabled={loading}
          className="flex-1 px-4 py-3 rounded-lg bg-ink-800 border border-ink-700 text-steel-100 placeholder:text-steel-500 focus:outline-none focus:ring-2 focus:ring-ember-500/50 focus:border-ember-500 disabled:opacity-50 transition"
        />
        <button
          type="submit"
          disabled={loading || remaining <= 0}
          className="px-6 py-3 rounded-lg bg-ember-500 hover:bg-ember-400 disabled:opacity-50 disabled:cursor-not-allowed text-ink-950 font-semibold transition glow-ember inline-flex items-center justify-center gap-2 whitespace-nowrap"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Claiming…
            </>
          ) : remaining <= 0 ? (
            "Founding spots filled"
          ) : (
            <>
              Claim my spot
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>

      <div className="flex gap-2 text-xs">
        <button
          type="button"
          onClick={() => setPilotType("indie")}
          className={`px-3 py-1.5 rounded-md border transition ${
            pilotType === "indie"
              ? "bg-ember-500/10 border-ember-500/50 text-ember-300"
              : "bg-ink-800 border-ink-700 text-steel-400 hover:text-steel-200"
          }`}
        >
          Indie pilot
        </button>
        <button
          type="button"
          onClick={() => setPilotType("enterprise")}
          className={`px-3 py-1.5 rounded-md border transition ${
            pilotType === "enterprise"
              ? "bg-ember-500/10 border-ember-500/50 text-ember-300"
              : "bg-ink-800 border-ink-700 text-steel-400 hover:text-steel-200"
          }`}
        >
          Fleet / enterprise
        </button>
      </div>

      {error && (
        <p className="text-sm text-red-400" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
