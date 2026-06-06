import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Sparkles,
  Mail,
  Plane,
  Award,
  Settings2,
  ChevronRight,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth";
import AppHeader from "@/components/AppHeader";
import BottomNav from "@/components/BottomNav";
import SignOutButton from "@/components/SignOutButton";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Profile = any;

export default function ProfileScreen() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [stats, setStats] = useState({ jobs: 0, flights: 0, drones: 0 });

  useEffect(() => {
    if (!user) return;
    let mounted = true;
    (async () => {
      const sb = supabase();
      const [{ data: p }, j, f, d] = await Promise.all([
        sb.from("profiles").select("*").eq("id", user.id).maybeSingle(),
        sb.from("jobs").select("*", { count: "exact", head: true }).eq("user_id", user.id),
        sb.from("flight_logs").select("*", { count: "exact", head: true }).eq("user_id", user.id),
        sb.from("drones").select("*", { count: "exact", head: true }).eq("user_id", user.id).eq("retired", false),
      ]);
      if (!mounted) return;
      setProfile(p);
      setStats({
        jobs: j.count || 0,
        flights: f.count || 0,
        drones: d.count || 0,
      });
    })();
    return () => {
      mounted = false;
    };
  }, [user]);

  if (!user) return null;

  return (
    <>
      <AppHeader title="Profile" />
      <div className="flex-1 overflow-y-auto">
        <section className="px-4 py-6 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-ember-500/10 border border-ember-500/30 text-ember-400 text-xl font-bold mb-3">
            {(profile?.full_name || user.email)?.[0]?.toUpperCase() || "?"}
          </div>
          <h2 className="text-xl font-bold">
            {profile?.full_name || "Anonymous Pilot"}
          </h2>
          <p className="text-sm text-steel-400 mt-1">{user.email}</p>

          {profile?.founding_member && (
            <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-ember-500/10 border border-ember-500/30 text-ember-300 text-xs font-mono font-bold">
              <Sparkles className="w-3 h-3" />
              FOUNDING MEMBER
            </div>
          )}
        </section>

        <section className="grid grid-cols-3 gap-2 px-4 mb-4">
          <Stat label="Jobs" value={stats.jobs} />
          <Stat label="Flights" value={stats.flights} />
          <Stat label="Drones" value={stats.drones} />
        </section>

        <section className="px-4 mb-4">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-steel-400 mb-2">
            My fleet
          </h3>
          <NavRow to="/drones" icon={Plane} label="My drones" hint={`${stats.drones} active`} />
        </section>

        <section className="px-4 mb-4">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-steel-400 mb-2">
            Customize
          </h3>
          <NavRow
            to="/settings/fields"
            icon={Settings2}
            label="Custom flight fields"
            hint="Add fields tailored to your work"
          />
        </section>

        <section className="px-4 mb-4">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-steel-400 mb-2">
            Part 107 certification
          </h3>
          <div className="rounded-xl bg-ink-800/40 border border-ink-700/50">
            <Row icon={Award} label="Cert number" value={profile?.part_107_cert_number || "Not set"} />
            <Row icon={Plane} label="Cert date" value={profile?.part_107_cert_date || "Not set"} />
            <Row icon={Mail} label="Business" value={profile?.business_name || "Not set"} last />
          </div>
          <p className="text-xs text-steel-500 mt-2 px-1">
            Recurrent training every 24 months per 14 CFR §107.65.
          </p>
        </section>

        <section className="px-4 py-4">
          <SignOutButton />
        </section>

        <section className="px-4 pb-8 text-center">
          <p className="text-xs font-mono text-steel-600">IronPilot v1.0</p>
        </section>
      </div>
      <BottomNav />
    </>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="p-3 rounded-xl bg-ink-800/40 border border-ink-700/50 text-center">
      <p className="text-2xl font-bold font-mono">{value}</p>
      <p className="text-xs text-steel-400 mt-0.5">{label}</p>
    </div>
  );
}

function NavRow({
  to,
  icon: Icon,
  label,
  hint,
}: {
  to: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  icon: any;
  label: string;
  hint?: string;
}) {
  return (
    <Link
      to={to}
      className="flex items-center gap-3 p-4 rounded-xl bg-ink-800/40 border border-ink-700/50 hover:border-ember-500/30 transition"
    >
      <Icon className="w-5 h-5 text-ember-400 flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium">{label}</p>
        {hint && <p className="text-xs text-steel-400 mt-0.5">{hint}</p>}
      </div>
      <ChevronRight className="w-4 h-4 text-steel-500 flex-shrink-0" />
    </Link>
  );
}

function Row({
  icon: Icon,
  label,
  value,
  last,
}: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  icon: any;
  label: string;
  value: string;
  last?: boolean;
}) {
  return (
    <div
      className={`flex items-center gap-3 px-4 py-3 ${
        last ? "" : "border-b border-ink-700/50"
      }`}
    >
      <Icon className="w-4 h-4 text-steel-400 flex-shrink-0" />
      <span className="text-sm text-steel-400 flex-1">{label}</span>
      <span className="text-sm text-steel-200 font-medium truncate">{value}</span>
    </div>
  );
}
