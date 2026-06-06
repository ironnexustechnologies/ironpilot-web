import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Upload,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Loader2,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { pickFile } from "@/lib/native";
import { parseFlightLogFile, type ParsedFlight } from "@/lib/flight-log-parser";
import { formatDuration } from "@/lib/utils";
import AppHeader from "@/components/AppHeader";
import DroneSelector from "@/components/DroneSelector";
import CustomFieldsRenderer from "@/components/CustomFieldsRenderer";
import VoiceInput from "@/components/VoiceInput";

export default function UploadFlightScreen() {
  const { id: jobId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [jobTitle, setJobTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [parsing, setParsing] = useState(false);
  const [parsed, setParsed] = useState<ParsedFlight | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [droneId, setDroneId] = useState<string | null>(null);
  const [pilotNotes, setPilotNotes] = useState("");
  const [customData, setCustomData] = useState<Record<string, unknown>>({});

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

  async function handlePick() {
    setError(null);
    const f = await pickFile(".txt,.csv,.log");
    if (!f) return;

    if (f.size > 50 * 1024 * 1024) {
      setError("File too large (max 50MB).");
      return;
    }

    setFile(f);
    setParsing(true);
    try {
      const result = await parseFlightLogFile(f);
      setParsed(result);
    } catch (err) {
      console.error(err);
      setError("Could not parse this file.");
      setFile(null);
    } finally {
      setParsing(false);
    }
  }

  async function handleSave() {
    if (!file || !parsed || !jobId) return;
    if (!droneId) {
      setError("Pick which drone you flew.");
      return;
    }
    setError(null);
    setSaving(true);

    const sb = supabase();
    const {
      data: { user },
    } = await sb.auth.getUser();
    if (!user) {
      setError("Session expired.");
      setSaving(false);
      return;
    }

    const storagePath = `${user.id}/${jobId}/${Date.now()}-${file.name}`;
    const { error: uploadError } = await sb.storage
      .from("flight-logs")
      .upload(storagePath, file, { upsert: false });

    if (uploadError) {
      setError(`Upload failed: ${uploadError.message}`);
      setSaving(false);
      return;
    }

    const { error: insertError } = await sb.from("flight_logs").insert({
      job_id: jobId,
      user_id: user.id,
      drone_id: droneId,
      source_type: "manual_upload",
      source_filename: file.name,
      drone_model: parsed.drone_model,
      drone_serial: parsed.drone_serial,
      started_at: parsed.started_at || new Date().toISOString(),
      ended_at: parsed.ended_at,
      duration_seconds: Math.round(parsed.duration_seconds),
      max_altitude_agl_ft: parsed.max_altitude_agl_ft,
      max_groundspeed_mph: parsed.max_groundspeed_mph,
      total_distance_ft: parsed.total_distance_ft,
      takeoff_lat: parsed.takeoff_lat,
      takeoff_lng: parsed.takeoff_lng,
      raw_log_url: storagePath,
      parsed_telemetry: parsed.telemetry,
      anomalies: parsed.warnings.length ? { warnings: parsed.warnings } : null,
      pilot_notes: pilotNotes.trim() || null,
      custom_data: customData,
    });

    if (insertError) {
      setError(`Save failed: ${insertError.message}`);
      setSaving(false);
      return;
    }

    navigate(`/jobs/${jobId}`, { replace: true });
  }

  return (
    <>
      <AppHeader title="Upload flight log" back={`/jobs/${jobId}`} />
      <main className="flex-1 overflow-y-auto px-4 py-6">
        {!file ? (
          <div className="max-w-md mx-auto">
            <p className="text-sm text-steel-400 mb-6">
              For job:{" "}
              <span className="text-steel-200 font-medium">{jobTitle}</span>
            </p>

            <button
              onClick={handlePick}
              className="w-full p-8 rounded-2xl border-2 border-dashed border-ink-600 hover:border-ember-500 bg-ink-800/30 hover:bg-ember-500/5 transition group"
            >
              <Upload className="w-10 h-10 text-steel-400 group-hover:text-ember-400 mx-auto mb-3 transition" />
              <p className="font-semibold mb-1">Tap to choose a flight log</p>
              <p className="text-xs text-steel-400">
                DJI Fly .txt or DJI Pilot 2 .csv from your SD card
              </p>
            </button>

            <div className="mt-8 p-4 rounded-xl bg-ink-800/40 border border-ink-700/50">
              <h3 className="text-sm font-semibold mb-2">
                Where to find your flight log
              </h3>
              <ul className="text-xs text-steel-400 space-y-1.5 leading-relaxed">
                <li>
                  <span className="font-mono text-steel-300">DJI Fly:</span>{" "}
                  Profile → Flight Records → Share → Export TXT
                </li>
                <li>
                  <span className="font-mono text-steel-300">SD Card:</span>{" "}
                  Insert into your phone → look for FLY### folders
                </li>
              </ul>
            </div>

            {error && (
              <div
                role="alert"
                className="mt-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-sm text-red-300"
              >
                {error}
              </div>
            )}
          </div>
        ) : (
          <div className="max-w-md mx-auto space-y-5">
            <div className="p-4 rounded-xl bg-ink-800/40 border border-ink-700/50">
              <div className="flex items-start gap-3">
                <FileText className="w-5 h-5 text-ember-400 flex-shrink-0 mt-0.5" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium truncate">{file.name}</p>
                  <p className="text-xs text-steel-400 mt-0.5">
                    {(file.size / 1024).toFixed(1)} KB
                  </p>
                </div>
              </div>
            </div>

            {parsing && (
              <div className="flex items-center justify-center gap-2 py-8 text-steel-400">
                <Loader2 className="w-4 h-4 animate-spin" />
                Parsing telemetry…
              </div>
            )}

            {parsed && parsed.point_count > 0 && (
              <div className="space-y-5 animate-fade-in">
                <div className="grid grid-cols-2 gap-3">
                  <Stat label="Duration" value={formatDuration(parsed.duration_seconds)} />
                  <Stat label="Points" value={parsed.point_count.toLocaleString()} />
                  <Stat
                    label="Max altitude"
                    value={`${Math.round(parsed.max_altitude_agl_ft)} ft`}
                    warning={parsed.max_altitude_agl_ft > 400}
                  />
                  <Stat
                    label="Max speed"
                    value={`${Math.round(parsed.max_groundspeed_mph)} mph`}
                    warning={parsed.max_groundspeed_mph > 100}
                  />
                  <Stat
                    label="Distance flown"
                    value={`${Math.round(parsed.total_distance_ft).toLocaleString()} ft`}
                  />
                  <Stat
                    label="Takeoff GPS"
                    value={
                      parsed.takeoff_lat && parsed.takeoff_lng
                        ? `${parsed.takeoff_lat.toFixed(4)}, ${parsed.takeoff_lng.toFixed(4)}`
                        : "—"
                    }
                    mono
                  />
                </div>

                {parsed.warnings.length > 0 && (
                  <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30">
                    <div className="flex items-start gap-2 mb-2">
                      <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                      <p className="text-sm font-semibold text-amber-300">
                        Part 107 compliance flags
                      </p>
                    </div>
                    <ul className="text-xs text-amber-200/80 space-y-1 ml-6 list-disc">
                      {parsed.warnings.map((w, i) => (
                        <li key={i}>{w}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div>
                  <span className="block text-sm font-medium text-steel-300 mb-1.5">
                    Drone flown <span className="text-ember-400">*</span>
                  </span>
                  <DroneSelector value={droneId} onChange={setDroneId} required />
                </div>

                <div>
                  <span className="block text-sm font-medium text-steel-300 mb-1.5">
                    Pilot notes
                  </span>
                  <VoiceInput
                    value={pilotNotes}
                    onChange={setPilotNotes}
                    placeholder="Tap the mic to dictate."
                    rows={3}
                  />
                </div>

                <CustomFieldsRenderer
                  appliesTo="flight"
                  value={customData}
                  onChange={setCustomData}
                />

                <div className="flex items-center gap-2 text-sm text-green-400">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Parsed successfully.</span>
                </div>
              </div>
            )}

            {error && (
              <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-sm text-red-300">
                {error}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => {
                  setFile(null);
                  setParsed(null);
                  setError(null);
                  setPilotNotes("");
                  setCustomData({});
                }}
                disabled={saving}
                className="py-3 rounded-lg bg-ink-700 hover:bg-ink-600 disabled:opacity-50 text-steel-100 font-medium transition"
              >
                Pick another
              </button>
              <button
                onClick={handleSave}
                disabled={
                  saving || !parsed || parsed.point_count === 0 || !droneId
                }
                className="py-3 rounded-lg bg-ember-500 hover:bg-ember-400 disabled:opacity-50 text-ink-950 font-semibold transition inline-flex items-center justify-center gap-2"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save flight"}
              </button>
            </div>
          </div>
        )}
      </main>
    </>
  );
}

function Stat({
  label,
  value,
  mono,
  warning,
}: {
  label: string;
  value: string;
  mono?: boolean;
  warning?: boolean;
}) {
  return (
    <div
      className={`p-3 rounded-lg border ${
        warning
          ? "bg-amber-500/10 border-amber-500/30"
          : "bg-ink-800/40 border-ink-700/50"
      }`}
    >
      <p className="text-xs text-steel-400 mb-1">{label}</p>
      <p
        className={`text-base font-semibold ${
          mono ? "font-mono text-sm" : ""
        } ${warning ? "text-amber-300" : "text-steel-100"}`}
      >
        {value}
      </p>
    </div>
  );
}
