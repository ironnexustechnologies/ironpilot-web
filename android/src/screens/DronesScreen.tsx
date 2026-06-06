import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plane, Plus, Star } from "lucide-react";
import { supabase } from "@/lib/supabase";
import AppHeader from "@/components/AppHeader";
import BottomNav from "@/components/BottomNav";
import EmptyState from "@/components/EmptyState";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Drone = any;

export default function DronesScreen() {
  const [drones, setDrones] = useState<Drone[] | null>(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase()
        .from("drones")
        .select("*")
        .order("is_default", { ascending: false })
        .order("nickname", { ascending: true });
      setDrones(data || []);
    })();
  }, []);

  return (
    <>
      <AppHeader
        title="My drones"
        back="/profile"
        action={
          <Link
            to="/drones/new"
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-ember-500 hover:bg-ember-400 text-ink-950 text-sm font-semibold transition"
          >
            <Plus className="w-4 h-4" />
            Add
          </Link>
        }
      />

      <div className="flex-1 overflow-y-auto">
        {drones === null ? (
          <div className="p-6 text-center text-sm text-steel-500">Loading…</div>
        ) : drones.length === 0 ? (
          <EmptyState
            icon={Plane}
            title="No drones yet"
            description="Add each drone you fly. The model and FAA registration auto-populate every flight log."
            cta={{ label: "Add your first drone", to: "/drones/new" }}
          />
        ) : (
          <ul className="divide-y divide-ink-700/50">
            {drones.map((d) => (
              <li key={d.id} className="px-4 py-4">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-ember-500/10 flex-shrink-0">
                    <Plane className="w-5 h-5 text-ember-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <h3 className="font-semibold truncate">{d.nickname}</h3>
                      {d.is_default && (
                        <Star className="w-3.5 h-3.5 text-ember-400 fill-current flex-shrink-0" />
                      )}
                      {d.retired && (
                        <span className="text-xs font-mono text-steel-500 uppercase">
                          retired
                        </span>
                      )}
                    </div>
                    {d.model && (
                      <p className="text-sm text-steel-400 truncate">{d.model}</p>
                    )}
                    <div className="flex flex-wrap gap-x-3 mt-1.5 text-xs font-mono text-steel-500">
                      {d.faa_registration && <span>FA {d.faa_registration}</span>}
                      {d.serial_number && (
                        <span className="truncate">
                          SN {d.serial_number.slice(0, 12)}…
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
      <BottomNav />
    </>
  );
}
