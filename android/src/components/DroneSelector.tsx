import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plane, Plus } from "lucide-react";
import { supabase } from "@/lib/supabase";

export interface DroneOption {
  id: string;
  nickname: string;
  model: string | null;
  faa_registration: string | null;
  is_default: boolean;
}

interface DroneSelectorProps {
  value: string | null;
  onChange: (id: string | null) => void;
  required?: boolean;
}

export default function DroneSelector({
  value,
  onChange,
  required,
}: DroneSelectorProps) {
  const [drones, setDrones] = useState<DroneOption[] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const { data } = await supabase()
        .from("drones")
        .select("id, nickname, model, faa_registration, is_default")
        .eq("retired", false)
        .order("is_default", { ascending: false })
        .order("nickname", { ascending: true });
      if (!mounted) return;
      const list = (data || []) as DroneOption[];
      setDrones(list);
      if (!value && list.length > 0) {
        const def = list.find((d) => d.is_default) || list[0];
        onChange(def.id);
      }
      setLoading(false);
    })();
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) {
    return (
      <div className="px-4 py-3 rounded-lg bg-ink-800 border border-ink-700 text-sm text-steel-500">
        Loading drones…
      </div>
    );
  }

  if (!drones || drones.length === 0) {
    return (
      <Link
        to="/drones/new"
        className="block px-4 py-3 rounded-lg bg-ember-500/10 border border-ember-500/30 text-sm text-ember-300 hover:bg-ember-500/15 transition"
      >
        <div className="flex items-center gap-2">
          <Plus className="w-4 h-4" />
          <span>Add your first drone to log flights</span>
        </div>
      </Link>
    );
  }

  return (
    <div className="space-y-2">
      <select
        value={value || ""}
        onChange={(e) => onChange(e.target.value || null)}
        required={required}
        className="ip-input appearance-none"
      >
        {!required && <option value="">No drone selected</option>}
        {drones.map((d) => (
          <option key={d.id} value={d.id}>
            {d.nickname}
            {d.model ? ` — ${d.model}` : ""}
            {d.is_default ? " (default)" : ""}
          </option>
        ))}
      </select>
      <div className="flex items-center justify-between text-xs">
        <Link
          to="/drones/new"
          className="text-ember-400 hover:text-ember-300 inline-flex items-center gap-1"
        >
          <Plus className="w-3 h-3" />
          Add another drone
        </Link>
        <Link
          to="/drones"
          className="text-steel-400 hover:text-steel-200 inline-flex items-center gap-1"
        >
          <Plane className="w-3 h-3" />
          Manage fleet
        </Link>
      </div>
    </div>
  );
}
