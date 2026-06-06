import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { format } from "date-fns";
import { Plane } from "lucide-react";
import { supabase } from "@/lib/supabase";
import AppHeader from "@/components/AppHeader";
import BottomNav from "@/components/BottomNav";
import EmptyState from "@/components/EmptyState";
import { formatDuration } from "@/lib/utils";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Flight = any;

export default function FlightsScreen() {
  const [flights, setFlights] = useState<Flight[] | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const { data } = await supabase()
        .from("flight_logs")
        .select(
          `id, job_id, started_at, duration_seconds, max_altitude_agl_ft,
           max_groundspeed_mph, drone_model,
           jobs ( title, client_name )`
        )
        .order("started_at", { ascending: false })
        .limit(200);
      if (mounted) setFlights(data || []);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <>
      <AppHeader title="Flights" />
      <div className="flex-1 overflow-y-auto">
        {flights === null ? (
          <div className="p-6 text-center text-sm text-steel-500">Loading…</div>
        ) : flights.length === 0 ? (
          <EmptyState
            icon={Plane}
            title="No flights logged yet"
            description="Once you upload a log or log one manually, all flights appear here."
            cta={{ label: "Go to jobs", to: "/jobs" }}
          />
        ) : (
          <ul className="divide-y divide-ink-700/50">
            {flights.map((f) => {
              const job = f.jobs;
              return (
                <li key={f.id}>
                  <Link
                    to={`/flights/${f.id}`}
                    className="block px-4 py-3.5 hover:bg-ink-800/40 transition"
                  >
                    <p className="text-sm font-semibold truncate">
                      {job?.title || "Untitled job"}
                    </p>
                    <p className="text-xs text-steel-400 mt-0.5">
                      {f.drone_model && `${f.drone_model} · `}
                      {f.started_at &&
                        format(new Date(f.started_at), "MMM d · h:mm a")}
                    </p>
                    <div className="flex gap-4 text-xs text-steel-400 font-mono mt-1">
                      <span>{formatDuration(f.duration_seconds || 0)}</span>
                      <span>{Math.round(f.max_altitude_agl_ft || 0)}ft AGL</span>
                      <span>{Math.round(f.max_groundspeed_mph || 0)}mph</span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      <BottomNav />
    </>
  );
}
