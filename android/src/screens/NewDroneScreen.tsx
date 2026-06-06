import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2, ArrowRight, Plane } from "lucide-react";
import { supabase } from "@/lib/supabase";
import AppHeader from "@/components/AppHeader";

const PRESETS = [
  { manufacturer: "DJI", model: "Mavic 3 Pro", weight_grams: 958, max_speed_mph: 47 },
  { manufacturer: "DJI", model: "Mavic 3", weight_grams: 895, max_speed_mph: 47 },
  { manufacturer: "DJI", model: "Air 3", weight_grams: 720, max_speed_mph: 47 },
  { manufacturer: "DJI", model: "Air 2S", weight_grams: 595, max_speed_mph: 42 },
  { manufacturer: "DJI", model: "Mini 4 Pro", weight_grams: 249, max_speed_mph: 36 },
  { manufacturer: "DJI", model: "Mini 4K", weight_grams: 246, max_speed_mph: 36 },
  { manufacturer: "DJI", model: "Matrice 350 RTK", weight_grams: 6470, max_speed_mph: 51 },
  { manufacturer: "Autel", model: "EVO Lite+", weight_grams: 835, max_speed_mph: 40 },
  { manufacturer: "Autel", model: "EVO Max 4T", weight_grams: 1620, max_speed_mph: 51 },
  { manufacturer: "Skydio", model: "X10", weight_grams: 1950, max_speed_mph: 45 },
  { manufacturer: "Parrot", model: "Anafi USA", weight_grams: 500, max_speed_mph: 33 },
];

export default function NewDroneScreen() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    nickname: "",
    manufacturer: "",
    model: "",
    serial_number: "",
    faa_registration: "",
    weight_grams: "",
    max_speed_mph: "",
    is_default: false,
    notes: "",
  });

  function update<K extends keyof typeof form>(key: K, v: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: v }));
  }

  function applyPreset(p: (typeof PRESETS)[number]) {
    setForm((f) => ({
      ...f,
      manufacturer: p.manufacturer,
      model: p.model,
      weight_grams: String(p.weight_grams),
      max_speed_mph: String(p.max_speed_mph),
      nickname: f.nickname || `${p.manufacturer} ${p.model}`,
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!form.nickname.trim()) {
      setError('Give your drone a nickname (e.g. "Backup Mini").');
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

    if (form.is_default) {
      await sb
        .from("drones")
        .update({ is_default: false })
        .eq("user_id", user.id)
        .eq("is_default", true);
    }

    const { error: insertError } = await sb.from("drones").insert({
      user_id: user.id,
      nickname: form.nickname.trim(),
      manufacturer: form.manufacturer.trim() || null,
      model: form.model.trim() || null,
      serial_number: form.serial_number.trim() || null,
      faa_registration:
        form.faa_registration.trim().toUpperCase().replace(/[^A-Z0-9]/g, "") || null,
      weight_grams: form.weight_grams ? parseInt(form.weight_grams, 10) || null : null,
      max_speed_mph: form.max_speed_mph ? parseInt(form.max_speed_mph, 10) || null : null,
      is_default: form.is_default,
      notes: form.notes.trim() || null,
    });

    if (insertError) {
      setError(insertError.message);
      setLoading(false);
      return;
    }

    navigate("/drones", { replace: true });
  }

  return (
    <>
      <AppHeader title="Add drone" back="/drones" />
      <main className="flex-1 overflow-y-auto px-4 py-6">
        <form onSubmit={handleSubmit} className="space-y-5 max-w-md mx-auto">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-steel-400 mb-2">
              Quick fill
            </p>
            <div className="flex flex-wrap gap-2">
              {PRESETS.map((p) => (
                <button
                  key={p.model}
                  type="button"
                  onClick={() => applyPreset(p)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs bg-ink-800 border border-ink-700 text-steel-300 hover:border-ember-500/40 hover:text-ember-300 transition"
                >
                  <Plane className="w-3 h-3" />
                  {p.model}
                </button>
              ))}
            </div>
          </div>

          <hr className="border-ink-700/50" />

          <Field label="Nickname" required>
            <input
              type="text"
              required
              maxLength={60}
              value={form.nickname}
              onChange={(e) => update("nickname", e.target.value)}
              placeholder='"Mavic 3 Pro - Black"'
              className="ip-input"
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Manufacturer">
              <input
                type="text"
                value={form.manufacturer}
                onChange={(e) => update("manufacturer", e.target.value)}
                placeholder="DJI"
                className="ip-input"
              />
            </Field>
            <Field label="Model">
              <input
                type="text"
                value={form.model}
                onChange={(e) => update("model", e.target.value)}
                placeholder="Mavic 3 Pro"
                className="ip-input"
              />
            </Field>
          </div>

          <Field label="Serial number">
            <input
              type="text"
              value={form.serial_number}
              onChange={(e) => update("serial_number", e.target.value)}
              className="ip-input font-mono text-sm"
            />
          </Field>

          <Field label="FAA registration">
            <input
              type="text"
              value={form.faa_registration}
              onChange={(e) => update("faa_registration", e.target.value.toUpperCase())}
              placeholder="FA12345AB78"
              maxLength={20}
              className="ip-input font-mono"
            />
            <p className="text-xs text-steel-500 mt-1">
              Required by §107.13 for drones over 0.55 lb.
            </p>
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Weight (g)">
              <input
                type="number"
                inputMode="numeric"
                value={form.weight_grams}
                onChange={(e) => update("weight_grams", e.target.value)}
                placeholder="958"
                className="ip-input"
              />
            </Field>
            <Field label="Max speed (mph)">
              <input
                type="number"
                inputMode="numeric"
                value={form.max_speed_mph}
                onChange={(e) => update("max_speed_mph", e.target.value)}
                placeholder="47"
                className="ip-input"
              />
            </Field>
          </div>

          <label className="flex items-start gap-3 p-3 rounded-lg bg-ink-800/40 border border-ink-700/50 cursor-pointer">
            <input
              type="checkbox"
              checked={form.is_default}
              onChange={(e) => update("is_default", e.target.checked)}
              className="w-5 h-5 mt-0.5 rounded accent-ember-500"
            />
            <span className="flex-1">
              <span className="block text-sm font-medium text-steel-200">
                Set as default
              </span>
              <span className="block text-xs text-steel-500 mt-0.5">
                Auto-selected on new flight logs.
              </span>
            </span>
          </label>

          {error && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-sm text-red-300">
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
                Save drone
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
