import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ClipboardList, Plus, MapPin, Calendar } from "lucide-react";
import { format } from "date-fns";
import { supabase } from "@/lib/supabase";
import AppHeader from "@/components/AppHeader";
import BottomNav from "@/components/BottomNav";
import EmptyState from "@/components/EmptyState";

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

const STATUS_STYLES: Record<string, string> = {
  planned: "bg-steel-500/20 text-steel-300 border-steel-500/30",
  in_progress: "bg-ember-500/20 text-ember-300 border-ember-500/30",
  completed: "bg-green-500/20 text-green-300 border-green-500/30",
  archived: "bg-ink-700/40 text-steel-500 border-ink-700",
};

interface Job {
  id: string;
  title: string;
  client_name: string | null;
  site_address: string | null;
  scope: string | null;
  status: string;
  scheduled_at: string | null;
}

export default function JobsScreen() {
  const [jobs, setJobs] = useState<Job[] | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const { data } = await supabase()
        .from("jobs")
        .select("id, title, client_name, site_address, scope, status, scheduled_at")
        .order("created_at", { ascending: false })
        .limit(100);
      if (mounted) setJobs((data || []) as Job[]);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <>
      <AppHeader
        title="Jobs"
        action={
          <Link
            to="/jobs/new"
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-ember-500 hover:bg-ember-400 text-ink-950 text-sm font-semibold transition"
          >
            <Plus className="w-4 h-4" />
            New
          </Link>
        }
      />

      <div className="flex-1 overflow-y-auto">
        {jobs === null ? (
          <div className="p-6 text-center text-sm text-steel-500">Loading…</div>
        ) : jobs.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="No jobs yet"
            description="Create your first job to start tracking flights, photos, and client deliverables."
            cta={{ label: "Create your first job", to: "/jobs/new" }}
          />
        ) : (
          <ul className="divide-y divide-ink-700/50">
            {jobs.map((job) => (
              <li key={job.id}>
                <Link
                  to={`/jobs/${job.id}`}
                  className="block px-4 py-4 hover:bg-ink-800/40 active:bg-ink-800/60 transition"
                >
                  <div className="flex items-start justify-between gap-3 mb-1.5">
                    <h3 className="font-semibold truncate flex-1">{job.title}</h3>
                    <span
                      className={`text-xs font-mono font-semibold px-2 py-0.5 rounded-full border ${
                        STATUS_STYLES[job.status] || STATUS_STYLES.planned
                      }`}
                    >
                      {job.status.replace("_", " ")}
                    </span>
                  </div>

                  {job.client_name && (
                    <p className="text-sm text-steel-300 mb-1">{job.client_name}</p>
                  )}

                  <div className="flex flex-wrap gap-3 text-xs text-steel-400">
                    {job.scope && (
                      <span>{SCOPE_LABELS[job.scope] || job.scope}</span>
                    )}
                    {job.site_address && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {job.site_address}
                      </span>
                    )}
                    {job.scheduled_at && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {format(new Date(job.scheduled_at), "MMM d, yyyy")}
                      </span>
                    )}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      <BottomNav />
    </>
  );
}
