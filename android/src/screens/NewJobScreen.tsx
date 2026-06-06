import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2, ArrowRight } from "lucide-react";
import { supabase } from "@/lib/supabase";
import AppHeader from "@/components/AppHeader";

const SCOPE_OPTIONS = [
  { value: "roof_inspection", label: "Roof inspection" },
  { value: "solar_inspection", label: "Solar inspection" },
  { value: "real_estate", label: "Real estate" },
  { value: "construction_progress", label: "Construction progress" },
  { value: "insurance_claim", label: "Insurance claim" },
  { value: "agricultural", label: "Agricultural" },
  { value: "mapping_survey", label: "Mapping / survey" },
  { value: "event", label: "Event" },
  { value: "other", label: "Other" },
];

export default function NewJobScreen() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: "",
    client_name: "",
    client_email: "",
    site_address: "",
    scope: "",
    scheduled_at: "",
    notes: "",
  });

  function update<K extends keyof typeof form>(key: K, v: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: v }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!form.title.trim()) {
      setError("Job title is required.");
      return;
    }
    setLoading(true);

    const sb = supabase();
    const {
      data: { user },
    } = await sb.auth.getUser();
    if (!user) {
      setError("Session expired.");
      setLoading(false);
      return;
    }

    const { data, error: insertError } = await sb
      .from("jobs")
      .insert({
        user_id: user.id,
        title: form.title.trim(),
        client_name: form.client_name.trim() || null,
        client_email: form.client_email.trim() || null,
        site_address: form.site_address.trim() || null,
        scope: form.scope || null,
        scheduled_at: form.scheduled_at
          ? new Date(form.scheduled_at).toISOString()
          : null,
        notes: form.notes.trim() || null,
        status: "planned",
      })
      .select("id")
      .single();

    if (insertError || !data) {
      setError(insertError?.message || "Could not create job.");
      setLoading(false);
      return;
    }
    navigate(`/jobs/${data.id}`, { replace: true });
  }

  return (
    <>
      <AppHeader title="New job" back="/jobs" />
      <main className="flex-1 overflow-y-auto px-4 py-6">
        <form onSubmit={handleSubmit} className="space-y-5 max-w-md mx-auto">
          <Field label="Job title" required>
            <input
              type="text"
              required
              maxLength={140}
              value={form.title}
              onChange={(e) => update("title", e.target.value)}
              placeholder="123 Main St. — Roof inspection"
              className="ip-input"
            />
          </Field>

          <Field label="Client name">
            <input
              type="text"
              value={form.client_name}
              onChange={(e) => update("client_name", e.target.value)}
              placeholder="Acme Properties LLC"
              className="ip-input"
            />
          </Field>

          <Field label="Client email">
            <input
              type="email"
              inputMode="email"
              value={form.client_email}
              onChange={(e) => update("client_email", e.target.value)}
              placeholder="client@example.com"
              className="ip-input"
            />
          </Field>

          <Field label="Site address">
            <input
              type="text"
              value={form.site_address}
              onChange={(e) => update("site_address", e.target.value)}
              placeholder="Street, city, state"
              className="ip-input"
            />
          </Field>

          <Field label="Job scope">
            <select
              value={form.scope}
              onChange={(e) => update("scope", e.target.value)}
              className="ip-input appearance-none"
            >
              <option value="">Select scope…</option>
              {SCOPE_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Scheduled date">
            <input
              type="datetime-local"
              value={form.scheduled_at}
              onChange={(e) => update("scheduled_at", e.target.value)}
              className="ip-input"
            />
          </Field>

          <Field label="Notes">
            <textarea
              rows={3}
              maxLength={2000}
              value={form.notes}
              onChange={(e) => update("notes", e.target.value)}
              placeholder="Scope details, access info, contact preferences…"
              className="ip-input resize-y"
            />
          </Field>

          {error && (
            <div
              role="alert"
              className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-sm text-red-300"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-lg bg-ember-500 hover:bg-ember-400 disabled:opacity-50 text-ink-950 font-semibold transition inline-flex items-center justify-center gap-2 glow-ember"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                Create job
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </main>
    </>
  );
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="block text-sm font-medium text-steel-300 mb-1.5">
        {label}
        {required && <span className="text-ember-400 ml-0.5">*</span>}
      </span>
      {children}
    </label>
  );
}
