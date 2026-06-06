import {
  ClipboardList,
  Plane,
  Camera,
  User,
  ChevronLeft,
  Upload,
  MapPin,
  Plus,
  AlertTriangle,
  Mic,
} from "lucide-react";

/**
 * Renders the actual IronPilot mobile UI inside CSS phone frames.
 * Three screens, no real screenshots needed — we paint them with HTML/Tailwind
 * using the same brand tokens the real app uses. Looks premium and stays in sync.
 */
export default function AppShowcase() {
  return (
    <section className="relative py-24 md:py-32 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <div className="max-w-2xl mx-auto text-center mb-16">
          <h2 className="text-sm font-mono font-semibold text-ember-400 uppercase tracking-wider mb-3">
            Built for the field
          </h2>
          <h3 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
            Designed for one hand and a controller.
          </h3>
          <p className="text-lg text-steel-400 leading-relaxed">
            Every screen is thumb-reachable, every action is one tap, every form
            has a mic button. Built by a Part 107 pilot who flies for a living.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-6 max-w-5xl mx-auto items-end">
          <PhoneFrame caption="Your jobs at a glance">
            <JobsScreen />
          </PhoneFrame>

          <PhoneFrame caption="Log a flight in 30 seconds" featured>
            <LogFlightScreen />
          </PhoneFrame>

          <PhoneFrame caption="Hand a report to your client">
            <ReportScreen />
          </PhoneFrame>
        </div>

        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-3 max-w-3xl mx-auto text-center">
          <StatPill value="< 30s" label="To log a flight" />
          <StatPill value="100%" label="Offline-capable" />
          <StatPill value="0" label="Spreadsheets needed" />
          <StatPill value="∞" label="Custom fields" />
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */

function PhoneFrame({
  children,
  caption,
  featured,
}: {
  children: React.ReactNode;
  caption: string;
  featured?: boolean;
}) {
  return (
    <figure
      className={`flex flex-col items-center transition-all duration-300 ${
        featured ? "md:scale-110 md:-translate-y-2 z-10" : ""
      }`}
    >
      {/* Phone outer frame */}
      <div
        className={`relative mx-auto w-[270px] h-[560px] rounded-[44px] p-2.5 shadow-2xl bg-gradient-to-b from-ink-700 via-ink-800 to-ink-900 ${
          featured ? "ring-2 ring-ember-500/30 shadow-ember-500/20" : ""
        }`}
      >
        {/* Screen */}
        <div className="w-full h-full rounded-[34px] overflow-hidden bg-ink-950 relative">
          {/* Notch */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-5 bg-ink-950 rounded-b-2xl z-20" />
          {children}
        </div>
      </div>
      <figcaption
        className={`mt-4 text-sm font-medium ${
          featured ? "text-ember-300" : "text-steel-400"
        }`}
      >
        {caption}
      </figcaption>
    </figure>
  );
}

function StatPill({ value, label }: { value: string; label: string }) {
  return (
    <div className="px-4 py-3 rounded-xl bg-ink-800/40 border border-ink-700/50">
      <p className="text-2xl font-bold font-mono gradient-text">{value}</p>
      <p className="text-xs text-steel-400 mt-0.5">{label}</p>
    </div>
  );
}

/* ============ Painted screens (no real screenshots needed) ================ */

function ScreenHeader({
  title,
  back,
  action,
}: {
  title: string;
  back?: boolean;
  action?: React.ReactNode;
}) {
  return (
    <div className="px-3 pt-7 pb-2 flex items-center justify-between bg-ink-950/95 border-b border-ink-700/40">
      <div className="flex items-center gap-1.5 min-w-0">
        {back && <ChevronLeft className="w-4 h-4 text-steel-400" />}
        <span className="text-xs font-semibold truncate text-steel-100">
          {title}
        </span>
      </div>
      {action}
    </div>
  );
}

function BottomTabs({ active = 0 }: { active?: number }) {
  const tabs = [
    { Icon: ClipboardList, label: "Jobs" },
    { Icon: Plane, label: "Flights" },
    { Icon: Camera, label: "Photos" },
    { Icon: User, label: "Profile" },
  ];
  return (
    <div className="absolute bottom-0 inset-x-0 grid grid-cols-4 bg-ink-900/95 border-t border-ink-700/40 py-1.5">
      {tabs.map((t, i) => (
        <div
          key={t.label}
          className={`flex flex-col items-center gap-0.5 ${
            i === active ? "text-ember-400" : "text-steel-500"
          }`}
        >
          <t.Icon className="w-3.5 h-3.5" />
          <span className="text-[9px] font-medium">{t.label}</span>
        </div>
      ))}
    </div>
  );
}

function JobsScreen() {
  const jobs = [
    {
      title: "1247 Pine Ridge Dr",
      client: "Anderson Roofing",
      tag: "Roof inspection",
      status: "completed",
    },
    {
      title: "Westfield Solar Array",
      client: "GreenLeaf Energy",
      tag: "Solar inspection",
      status: "in_progress",
    },
    {
      title: "Sunset Heights — Phase 2",
      client: "Patel Construction",
      tag: "Construction",
      status: "planned",
    },
    {
      title: "112 Maple Ln Listing",
      client: "Vista Realty",
      tag: "Real estate",
      status: "completed",
    },
  ];

  const statusStyles: Record<string, string> = {
    completed: "bg-green-500/20 text-green-300",
    in_progress: "bg-ember-500/20 text-ember-300",
    planned: "bg-steel-500/20 text-steel-300",
  };

  return (
    <div className="h-full pb-12 text-steel-100 flex flex-col">
      <ScreenHeader
        title="Jobs"
        action={
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-ember-500 text-ink-950">
            + New
          </span>
        }
      />
      <div className="flex-1 overflow-hidden">
        {jobs.map((j) => (
          <div key={j.title} className="px-3 py-2.5 border-b border-ink-800/60">
            <div className="flex items-start justify-between gap-2 mb-0.5">
              <p className="text-[11px] font-semibold truncate">{j.title}</p>
              <span
                className={`text-[8px] font-mono px-1.5 py-0.5 rounded-full ${statusStyles[j.status]}`}
              >
                {j.status.replace("_", " ")}
              </span>
            </div>
            <p className="text-[10px] text-steel-400 truncate">{j.client}</p>
            <p className="text-[9px] text-steel-500 mt-0.5">{j.tag}</p>
          </div>
        ))}
      </div>
      <BottomTabs active={0} />
    </div>
  );
}

function LogFlightScreen() {
  return (
    <div className="h-full pb-12 text-steel-100 flex flex-col">
      <ScreenHeader title="Log flight" back />
      <div className="flex-1 overflow-hidden px-3 py-3 space-y-2.5">
        <div>
          <p className="text-[9px] text-steel-400 mb-1">DRONE</p>
          <div className="px-2.5 py-1.5 rounded bg-ink-800 border border-ink-700 text-[10px] flex items-center justify-between">
            <span>Mavic 3 Pro — Black ⭐</span>
            <span className="text-steel-500">▾</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <div className="px-2 py-1.5 rounded bg-ink-800/60 border border-ink-700/50">
            <p className="text-[8px] text-steel-500">Max altitude</p>
            <p className="text-[11px] font-bold">385 <span className="text-[8px] text-steel-400">ft</span></p>
          </div>
          <div className="px-2 py-1.5 rounded bg-amber-500/10 border border-amber-500/30">
            <p className="text-[8px] text-amber-300/80">Max speed ⚠</p>
            <p className="text-[11px] font-bold text-amber-300">
              112 <span className="text-[8px]">mph</span>
            </p>
          </div>
        </div>

        <div className="p-2 rounded bg-amber-500/10 border border-amber-500/30 flex gap-1.5">
          <AlertTriangle className="w-3 h-3 text-amber-400 flex-shrink-0 mt-0.5" />
          <p className="text-[8px] text-amber-200/80 leading-tight">
            §107.51 — exceeds 100mph limit
          </p>
        </div>

        <div>
          <p className="text-[9px] text-steel-400 mb-1">TAKEOFF GPS</p>
          <div className="flex gap-1">
            <div className="flex-1 px-2 py-1.5 rounded bg-ink-800 border border-ink-700 text-[9px] font-mono">
              40.7128
            </div>
            <div className="flex-1 px-2 py-1.5 rounded bg-ink-800 border border-ink-700 text-[9px] font-mono">
              -74.0060
            </div>
            <div className="px-2 rounded bg-ember-500/20 border border-ember-500/40 flex items-center">
              <MapPin className="w-3 h-3 text-ember-400" />
            </div>
          </div>
        </div>

        <div>
          <p className="text-[9px] text-steel-400 mb-1">PILOT NOTES</p>
          <div className="relative">
            <div className="px-2 py-1.5 rounded bg-ink-800 border border-ink-700 text-[9px] text-steel-400 h-10 italic">
              &ldquo;Clear conditions, slight crosswind from the south&hellip;&rdquo;
            </div>
            <div className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-red-500/30 flex items-center justify-center animate-pulse">
              <Mic className="w-2.5 h-2.5 text-red-300" />
            </div>
          </div>
        </div>

        <button className="w-full py-2 rounded bg-ember-500 text-ink-950 text-[10px] font-bold">
          Save flight log
        </button>
      </div>
      <BottomTabs active={0} />
    </div>
  );
}

function ReportScreen() {
  return (
    <div className="h-full pb-12 text-steel-100 flex flex-col">
      <ScreenHeader title="Client report" back />

      <div className="flex-1 overflow-hidden px-3 py-3">
        <div className="bg-white text-ink-950 rounded-md p-2.5 shadow-xl">
          <div className="border-b-2 border-ember-500 pb-1.5 mb-2">
            <p className="text-[6px] text-steel-500 uppercase tracking-wider mb-0.5">
              Drone Operations Report
            </p>
            <h4 className="text-[10px] font-bold">1247 Pine Ridge Dr</h4>
            <p className="text-[7px] text-steel-700">Anderson Roofing</p>
          </div>

          <div className="text-[6px] space-y-0.5 mb-2">
            <p><b>Pilot:</b> Iron Nexus</p>
            <p><b>Part 107 #:</b> FA89241BC02</p>
            <p><b>Date:</b> May 14, 2026</p>
          </div>

          <div className="grid grid-cols-3 gap-0.5 mb-2">
            <div className="text-center bg-steel-100 rounded p-0.5">
              <p className="text-[5px] text-steel-500">Flights</p>
              <p className="text-[8px] font-bold">3</p>
            </div>
            <div className="text-center bg-steel-100 rounded p-0.5">
              <p className="text-[5px] text-steel-500">Airtime</p>
              <p className="text-[8px] font-bold">42:18</p>
            </div>
            <div className="text-center bg-steel-100 rounded p-0.5">
              <p className="text-[5px] text-steel-500">Max AGL</p>
              <p className="text-[8px] font-bold">385ft</p>
            </div>
          </div>

          <p className="text-[5px] text-steel-700 leading-tight border-t pt-1">
            I certify all flights were conducted in accordance with 14 CFR Part 107…
          </p>
        </div>

        <div className="mt-3 space-y-1.5">
          <button className="w-full py-1.5 rounded bg-ember-500 text-ink-950 text-[10px] font-bold flex items-center justify-center gap-1">
            <Upload className="w-3 h-3 rotate-180" />
            Save as PDF
          </button>
          <button className="w-full py-1.5 rounded bg-ink-700 text-steel-100 text-[10px] font-medium border border-ink-700">
            Share with client
          </button>
        </div>
      </div>
      <BottomTabs active={0} />
    </div>
  );
}
