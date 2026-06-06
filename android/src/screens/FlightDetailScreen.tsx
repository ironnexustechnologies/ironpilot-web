import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { format } from "date-fns";
import {
  Plane,
  Clock,
  Gauge,
  Mountain,
  MapPin,
  AlertTriangle,
  FileText,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import AppHeader from "@/components/AppHeader";
import BottomNav from "@/components/BottomNav";
import { formatDuration } from "@/lib/utils";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Flight = any;

export default function FlightDetailScreen() {
  const { id } = useParams<{ id: string }>();
  const [flight, setFlight] = useState<Flight | null>(null);

  useEffect(() => {
    if (!id) return;
    (async () => {
      const { data } = await supabase()
        .from("flight_logs")
        .select(`*, jobs ( id, title, client_name )`)
        .eq("id", id)
        .maybeSingle();
      setFlight(data);
    })();
  }, [id]);

  if (!flight)
    return (
      <>
        <AppHeader title="Loading…" back="/flights" />
        <BottomNav />
      </>
    );

  const job = flight.jobs;
  const warnings: string[] = flight.anomalies?.warnings || [];

  return (
    <>
      <AppHeader
        title="Flight detail"
        back={job ? `/jobs/${job.id}` : "/flights"}
      />
      <div className="flex-1 overflow-y-auto">
        {job && (
          <Link
            to={`/jobs/${job.id}`}
            className="block px-4 py-3 bg-ink-800/40 border-b border-ink-700/50 hover:bg-ink-800/60 transition"
          >
            <p className="text-xs text-steel-400 mb-0.5">JOB</p>
            <p className="text-sm font-semibold truncate">{job.title}</p>
          </Link>
        )}

        <section className="px-4 py-5 border-b border-ink-700/50">
          <p className="text-xs font-mono text-steel-500 mb-1">
            {flight.started_at &&
              format(new Date(flight.started_at), "EEE, MMM d · h:mm a")}
          </p>
          <h2 className="text-2xl font-bold mb-4">
            {flight.drone_model || "Flight"}{" "}
            <span className="text-steel-500 font-mono text-lg">
              #{flight.id.slice(0, 6)}
            </span>
          </h2>

          <div className="grid grid-cols-2 gap-3">
            <StatCard
              icon={Clock}
              label="Duration"
              value={formatDuration(flight.duration_seconds || 0)}
            />
            <StatCard
              icon={Mountain}
              label="Max altitude"
              value={`${Math.round(flight.max_altitude_agl_ft || 0)} ft`}
              warning={(flight.max_altitude_agl_ft || 0) > 400}
              hint="AGL"
            />
            <StatCard
              icon={Gauge}
              label="Max speed"
              value={`${Math.round(flight.max_groundspeed_mph || 0)} mph`}
              warning={(flight.max_groundspeed_mph || 0) > 100}
            />
            <StatCard
              icon={Plane}
              label="Distance"
              value={`${Math.round(((flight.total_distance_ft || 0) / 5280) * 10) / 10} mi`}
            />
          </div>
        </section>

        {warnings.length > 0 && (
          <section className="px-4 py-4 border-b border-ink-700/50">
            <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30">
              <div className="flex items-start gap-2 mb-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                <p className="text-sm font-semibold text-amber-300">
                  Part 107 compliance flags
                </p>
              </div>
              <ul className="text-xs text-amber-200/80 space-y-1.5 ml-6 list-disc">
                {warnings.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {flight.takeoff_lat && flight.takeoff_lng && (
          <section className="px-4 py-4 border-b border-ink-700/50">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-steel-400 mb-2">
              Takeoff location
            </h3>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-ember-400 flex-shrink-0" />
              <span className="text-sm font-mono text-steel-200">
                {flight.takeoff_lat.toFixed(6)},{" "}
                {flight.takeoff_lng.toFixed(6)}
              </span>
            </div>
            <a
              href={`https://www.google.com/maps?q=${flight.takeoff_lat},${flight.takeoff_lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block mt-2 text-xs text-ember-400 hover:text-ember-300"
            >
              Open in Google Maps →
            </a>
          </section>
        )}

        {flight.pilot_notes && (
          <section className="px-4 py-4 border-b border-ink-700/50">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-steel-400 mb-2">
              Pilot notes
            </h3>
            <p className="text-sm text-steel-300 whitespace-pre-wrap leading-relaxed">
              {flight.pilot_notes}
            </p>
          </section>
        )}

        {flight.custom_data && Object.keys(flight.custom_data).length > 0 && (
          <section className="px-4 py-4 border-b border-ink-700/50">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-steel-400 mb-2">
              Custom fields
            </h3>
            <div className="space-y-2 text-sm">
              {Object.entries(flight.custom_data).map(([k, v]) => (
                <div key={k} className="flex justify-between gap-3">
                  <span className="text-steel-400 capitalize">
                    {k.replace(/_/g, " ")}
                  </span>
                  <span className="text-steel-200 font-medium truncate">
                    {String(Array.isArray(v) ? v.join(", ") : v ?? "—")}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {job && (
          <section className="p-4">
            <Link
              to={`/jobs/${job.id}/report`}
              className="flex items-center justify-center gap-2 w-full py-3 rounded-lg bg-ember-500 hover:bg-ember-400 text-ink-950 font-semibold transition glow-ember"
            >
              <FileText className="w-4 h-4" />
              Generate client report
            </Link>
          </section>
        )}
      </div>
      <BottomNav />
    </>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  warning,
}: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  icon: any;
  label: string;
  value: string;
  hint?: string;
  warning?: boolean;
}) {
  return (
    <div
      className={`p-4 rounded-xl border ${
        warning
          ? "bg-amber-500/10 border-amber-500/30"
          : "bg-ink-800/40 border-ink-700/50"
      }`}
    >
      <div className="flex items-center justify-between mb-2">
        <Icon
          className={`w-4 h-4 ${warning ? "text-amber-400" : "text-steel-400"}`}
        />
        {hint && (
          <span className="text-[10px] font-mono text-steel-500 uppercase">
            {hint}
          </span>
        )}
      </div>
      <p className="text-xs text-steel-400 mb-0.5">{label}</p>
      <p
        className={`text-lg font-bold ${
          warning ? "text-amber-300" : "text-steel-100"
        }`}
      >
        {value}
      </p>
    </div>
  );
}
