import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Loader2, ArrowRight, MapPin, AlertTriangle } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { getCurrentLocation } from "@/lib/native";
import AppHeader from "@/components/AppHeader";
import DroneSelector from "@/components/DroneSelector";
import CustomFieldsRenderer from "@/components/CustomFieldsRenderer";
import VoiceInput from "@/components/VoiceInput";

export default function LogFlightScreen() {
  const { id: jobId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [jobTitle, setJobTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [gettingLocation, setGettingLocation] = useState(false);
  const [droneId, setDroneId] = useState<string | null>(null);
  const [customData, setCustomData] = useState<Record<string, unknown>>({});

  const nowLocal = new Date();
  nowLocal.setSeconds(0, 0);
  const nowIso = nowLocal.toISOString().slice(0, 16);

  const [form, setForm] = useState({
    started_at: nowIso,
    duration_minutes: "",
    max_altitude_ft: "",
    max_speed_mph: "",
    total_distance_ft: "",
    takeoff_lat: "",
    takeoff_lng: "",
    pilot_notes: "",
    flight_within_vlos: true,
    flight_during_daylight: true,
    pre_flight_checklist_completed: false,
  });

  function update<K extends keyof typeof form>(k: K, v: (typeof form)[K]) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  useEffect(() => {
    if (!jobId) return;
    (async () => {
      const { data } = await supabase()
        .from("jobs")
        .select("title")
        .eq("id", jobId)
        .maybeSingle();
      if (data) setJobTitle(data.title);
    })();
  }, [jobId]);

  async function captureLocation() {
    setGettingLocation(true);
    const loc = await getCurrentLocation();
    setGettingLocation(false);
    if (loc) {
      update("takeoff_lat", loc.lat.toFixed(7));
      update("takeoff_lng", loc.lng.toFixed(7));
    } else {
      setError("Couldn't get location. Check app permissions.");
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!jobId) return;
    if (!form.started_at) {
      setError("Set the flight start time.");
      return;
    }

    const maxAlt = parseFloat(form.max_altitude_ft || "0");
    const maxSpd = parseFloat(form.max_speed_mph || "0");
    const warnings: string[] = [];
    if (maxAlt > 400)
      warnings.push(`Max altitude ${maxAlt}ft AGL exceeds §107.51 (400ft).`);
    if (maxSpd > 100)
      warnings.push(`Max groundspeed ${maxSpd}mph exceeds §107.51 (100mph).`);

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

    const startedAt = new Date(form.started_at).toISOString();
    const durationSeconds = form.duration_minutes
      ? Math.round(parseFloat(form.duration_minutes) * 60)
      : null;
    const endedAt = durationSeconds
      ? new Date(new Date(startedAt).getTime() + durationSeconds * 1000).toISOString()
      : null;

    const { data, error: insertError } = await sb
      .from("flight_logs")
      .insert({
        job_id: jobId,
        user_id: user.id,
        drone_id: droneId,
        source_type: "manual_entry",
        started_at: startedAt,
        ended_at: endedAt,
        duration_seconds: durationSeconds,
        max_altitude_agl_ft: maxAlt || null,
        max_groundspeed_mph: maxSpd || null,
        total_distance_ft: form.total_distance_ft
          ? parseFloat(form.total_distance_ft)
          : null,
        takeoff_lat: form.takeoff_lat ? parseFloat(form.takeoff_lat) : null,
        takeoff_lng: form.takeoff_lng ? parseFloat(form.takeoff_lng) : null,
        flight_within_vlos: form.flight_within_vlos,
        flight_during_daylight: form.flight_during_daylight,
        pre_flight_checklist_completed: form.pre_flight_checklist_completed,
        pilot_notes: form.pilot_notes.trim() || null,
        custom_data: customData,
        anomalies: warnings.length ? { warnings } : null,
      })
      .select("id")
      .single();

    if (insertError || !data) {
      setError(insertError?.message || "Could not save flight.");
      setLoading(false);
      return;
    }
    navigate(`/flights/${data.id}`, { replace: true });
  }

  return (
    <>
      <AppHeader title="Log flight manually" back={`/jobs/${jobId}`} />
      <main className="flex-1 overflow-y-auto px-4 py-6">
        <form onSubmit={handleSubmit} className="space-y-5 max-w-md mx-auto">
          <p className="text-sm text-steel-400">
            For job:{" "}
            <span className="text-steel-200 font-medium">{jobTitle}</span>
          </p>

          <Field label="Drone" required>
            <DroneSelector value={droneId} onChange={setDroneId} required />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Start time" required>
              <input
                type="datetime-local"
                required
                value={form.started_at}
                onChange={(e) => update("started_at", e.target.value)}
                className="ip-input"
              />
            </Field>
            <Field label="Duration (min)">
              <input
                type="number"
                inputMode="decimal"
                step="0.1"
                value={form.duration_minutes}
                onChange={(e) => update("duration_minutes", e.target.value)}
                placeholder="12.5"
                className="ip-input"
              />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Max altitude (ft AGL)">
              <input
                type="number"
                inputMode="decimal"
                value={form.max_altitude_ft}
                onChange={(e) => update("max_altitude_ft", e.target.value)}
                placeholder="120"
                className="ip-input"
              />
            </Field>
            <Field label="Max speed (mph)">
              <input
                type="number"
                inputMode="decimal"
                value={form.max_speed_mph}
                onChange={(e) => update("max_speed_mph", e.target.value)}
                placeholder="25"
                className="ip-input"
              />
            </Field>
          </div>

          <Field label="Distance flown (ft)">
            <input
              type="number"
              inputMode="decimal"
              value={form.total_distance_ft}
              onChange={(e) => update("total_distance_ft", e.target.value)}
              className="ip-input"
            />
          </Field>

          <Field label="Takeoff location">
            <div className="flex gap-2">
              <input
                type="text"
                inputMode="decimal"
                value={form.takeoff_lat}
                onChange={(e) => update("takeoff_lat", e.target.value)}
                placeholder="Lat"
                className="ip-input flex-1 font-mono text-sm"
              />
              <input
                type="text"
                inputMode="decimal"
                value={form.takeoff_lng}
                onChange={(e) => update("takeoff_lng", e.target.value)}
                placeholder="Lng"
                className="ip-input flex-1 font-mono text-sm"
              />
              <button
                type="button"
                onClick={captureLocation}
                disabled={gettingLocation}
                className="px-3 rounded-lg bg-ink-700 hover:bg-ember-500/20 disabled:opacity-50 text-ember-400 transition flex-shrink-0"
                title="Use my current location"
              >
                {gettingLocation ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <MapPin className="w-4 h-4" />
                )}
              </button>
            </div>
          </Field>

          <fieldset className="space-y-2">
            <legend className="text-xs font-semibold uppercase tracking-wider text-steel-400 mb-2">
              Part 107 compliance
            </legend>
            <Toggle
              label="Visual line of sight maintained (§107.31)"
              checked={form.flight_within_vlos}
              onChange={(v) => update("flight_within_vlos", v)}
            />
            <Toggle
              label="Daylight or civil twilight (§107.29)"
              checked={form.flight_during_daylight}
              onChange={(v) => update("flight_during_daylight", v)}
            />
            <Toggle
              label="Pre-flight inspection completed (§107.49)"
              checked={form.pre_flight_checklist_completed}
              onChange={(v) => update("pre_flight_checklist_completed", v)}
            />
          </fieldset>

          <Field label="Pilot notes">
            <VoiceInput
              value={form.pilot_notes}
              onChange={(v) => update("pilot_notes", v)}
              placeholder="Tap the mic to dictate."
              rows={4}
            />
          </Field>

          <CustomFieldsRenderer
            appliesTo="flight"
            value={customData}
            onChange={setCustomData}
          />

          {(parseFloat(form.max_altitude_ft || "0") > 400 ||
            parseFloat(form.max_speed_mph || "0") > 100) && (
            <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-amber-300">
                  Your values exceed §107.51 limits. They&apos;ll be flagged on
                  the record.
                </p>
              </div>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-sm text-red-300">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !droneId}
            className="w-full py-3 rounded-lg bg-ember-500 hover:bg-ember-400 disabled:opacity-50 text-ink-950 font-semibold transition inline-flex items-center justify-center gap-2 glow-ember"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                Save flight log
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

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-start gap-3 p-3 rounded-lg bg-ink-800/40 border border-ink-700/50 cursor-pointer hover:border-ember-500/30 transition">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="w-5 h-5 mt-0.5 rounded accent-ember-500"
      />
      <span className="text-sm text-steel-200">{label}</span>
    </label>
  );
}
