import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { format } from "date-fns";
import {
  Upload,
  Camera,
  Plane,
  FileText,
  MapPin,
  Calendar,
  Mail,
  PenLine,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import AppHeader from "@/components/AppHeader";
import BottomNav from "@/components/BottomNav";
import EmptyState from "@/components/EmptyState";
import { formatDuration } from "@/lib/utils";

const SCOPE_LABELS: Record<string, string> = {
  roof_inspection: "Roof inspection",
  solar_inspection: "Solar inspection",
  real_estate: "Real estate",
  construction_progress: "Construction",
  insurance_claim: "Insurance claim",
  agricultural: "Agricultural",
  mapping_survey: "Mapping / survey",
  event: "Event",
  other: "Other",
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Job = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Flight = any;

export default function JobDetailScreen() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [job, setJob] = useState<Job | null>(null);
  const [flights, setFlights] = useState<Flight[]>([]);
  const [photoCount, setPhotoCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    let mounted = true;
    (async () => {
      const sb = supabase();
      const [{ data: j }, { data: f }, { count: pc }] = await Promise.all([
        sb.from("jobs").select("*").eq("id", id).maybeSingle(),
        sb
          .from("flight_logs")
          .select(
            "id, started_at, duration_seconds, max_altitude_agl_ft, drone_model, source_type"
          )
          .eq("job_id", id)
          .order("started_at", { ascending: false }),
        sb
          .from("photos")
          .select("*", { count: "exact", head: true })
          .eq("job_id", id),
      ]);
      if (!mounted) return;
      if (!j) {
        navigate("/jobs", { replace: true });
        return;
      }
      setJob(j);
      setFlights(f || []);
      setPhotoCount(pc || 0);
      setLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, [id, navigate]);

  if (loading || !job) {
    return (
      <>
        <AppHeader title="Loading…" back="/jobs" />
        <BottomNav />
      </>
    );
  }

  return (
    <>
      <AppHeader title={job.title} back="/jobs" />
      <div className="flex-1 overflow-y-auto pb-4">
        <section className="p-4 border-b border-ink-700/50">
          {job.client_name && (
            <p className="text-base font-medium text-steel-200 mb-2">
              {job.client_name}
            </p>
          )}
          <div className="space-y-1.5 text-sm">
            {job.scope && (
              <p className="text-steel-300">
                {SCOPE_LABELS[job.scope] || job.scope}
              </p>
            )}
            {job.site_address && (
              <p className="inline-flex items-start gap-1.5 text-steel-400">
                <MapPin className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                {job.site_address}
              </p>
            )}
            {job.scheduled_at && (
              <p className="inline-flex items-center gap-1.5 text-steel-400">
                <Calendar className="w-3.5 h-3.5" />
                {format(new Date(job.scheduled_at), "EEE, MMM d · h:mm a")}
              </p>
            )}
            {job.client_email && (
              <p className="inline-flex items-center gap-1.5 text-steel-400">
                <Mail className="w-3.5 h-3.5" />
                {job.client_email}
              </p>
            )}
          </div>
        </section>

        <section className="grid grid-cols-2 gap-2 p-4">
          <Link
            to={`/jobs/${job.id}/upload`}
            className="p-4 rounded-xl bg-ember-500/10 border border-ember-500/30 hover:bg-ember-500/15 transition"
          >
            <Upload className="w-5 h-5 text-ember-400 mb-2" />
            <p className="text-sm font-semibold">Upload DJI log</p>
            <p className="text-xs text-steel-400 mt-0.5">.txt or .csv</p>
          </Link>

          <Link
            to={`/jobs/${job.id}/log-flight`}
            className="p-4 rounded-xl bg-ink-800/50 border border-ink-700/50 hover:border-ember-500/30 transition"
          >
            <PenLine className="w-5 h-5 text-steel-300 mb-2" />
            <p className="text-sm font-semibold">Log manually</p>
            <p className="text-xs text-steel-400 mt-0.5">Enter by hand</p>
          </Link>

          <Link
            to="/photos"
            className="p-4 rounded-xl bg-ink-800/50 border border-ink-700/50 hover:border-ember-500/30 transition"
          >
            <Camera className="w-5 h-5 text-steel-300 mb-2" />
            <p className="text-sm font-semibold">Photos</p>
            <p className="text-xs text-steel-400 mt-0.5">{photoCount} attached</p>
          </Link>

          {flights.length > 0 && (
            <Link
              to={`/jobs/${job.id}/report`}
              className="p-4 rounded-xl bg-ink-800/50 border border-ink-700/50 hover:border-ember-500/30 transition"
            >
              <FileText className="w-5 h-5 text-steel-300 mb-2" />
              <p className="text-sm font-semibold">Report</p>
              <p className="text-xs text-steel-400 mt-0.5">PDF for client</p>
            </Link>
          )}
        </section>

        <section className="px-4 py-2">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-steel-400">
              Flights
            </h2>
            <span className="text-xs font-mono text-steel-500">
              {flights.length}
            </span>
          </div>

          {flights.length === 0 ? (
            <EmptyState
              icon={Plane}
              title="No flights logged yet"
              description="Upload a DJI flight log or log one manually."
              cta={{
                label: "Log flight manually",
                to: `/jobs/${job.id}/log-flight`,
              }}
            />
          ) : (
            <ul className="divide-y divide-ink-700/50 -mx-4 border-y border-ink-700/50">
              {flights.map((f) => (
                <li key={f.id}>
                  <Link
                    to={`/flights/${f.id}`}
                    className="block px-4 py-3 hover:bg-ink-800/40 transition"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium truncate">
                          {f.drone_model || "Flight"}{" "}
                          <span className="text-steel-500 font-mono">
                            #{f.id.slice(0, 6)}
                          </span>
                          {f.source_type === "manual_entry" && (
                            <span className="ml-2 text-xs font-mono text-ember-400/80">
                              manual
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-steel-400 mt-0.5">
                          {f.started_at &&
                            format(new Date(f.started_at), "MMM d · h:mm a")}
                          {f.duration_seconds &&
                            ` · ${formatDuration(f.duration_seconds)}`}
                        </p>
                      </div>
                      {f.max_altitude_agl_ft && (
                        <span className="text-xs font-mono text-steel-300 whitespace-nowrap">
                          {Math.round(f.max_altitude_agl_ft)}ft AGL
                        </span>
                      )}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {job.notes && (
          <section className="px-4 py-4 border-t border-ink-700/50 mt-2">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-steel-400 mb-2">
              Notes
            </h2>
            <p className="text-sm text-steel-300 whitespace-pre-wrap leading-relaxed">
              {job.notes}
            </p>
          </section>
        )}
      </div>
      <BottomNav />
    </>
  );
}
