import {
  FileCheck2,
  CloudSun,
  MapPinned,
  AlertOctagon,
  Battery,
  Send,
} from "lucide-react";

const FEATURES = [
  {
    icon: FileCheck2,
    title: "Auto-generated flight logs",
    body: "Every flight becomes an FAA-ready record: PIC, drone serial, registration, airspace class, weather, max altitude AGL, anomalies — all populated automatically from your DJI log.",
    rule: "14 CFR §107 — §1.10 maintenance & log",
  },
  {
    icon: CloudSun,
    title: "Weather decoded for pilots",
    body: "We pull the nearest METAR and turn it into plain English. \"Visibility 8SM ✓, ceiling BKN 4,500ft ✓, winds 15G22 from 240° ⚠️ — above your drone's rated 19kt.\"",
    rule: "Cheat sheet §4.2–4.5",
  },
  {
    icon: MapPinned,
    title: "Airspace + LAANC, instantly",
    body: "Type a job address. We tell you the airspace class, floor, ceiling, controlling facility, and submit the LAANC request — all before you leave the truck.",
    rule: "Cheat sheet §5.4 + LAANC",
  },
  {
    icon: AlertOctagon,
    title: "Accident reporting wizard",
    body: "DJI telemetry detects the crash, starts the 10-day countdown, and walks you through the FAA report — pre-filled with last-known coordinates, flight log, and photos.",
    rule: "14 CFR §107.9 Accident Reporting",
  },
  {
    icon: Battery,
    title: "Battery + maintenance log",
    body: "Cycle counts from DJI SDK, voltage divergence alerts, thermal runaway flagging, and a maintenance log that satisfies the FAA inspector — no spreadsheets.",
    rule: "Cheat sheet §1.10, §1.13",
  },
  {
    icon: Send,
    title: "Branded client report → email",
    body: "One tap generates a PDF with map, flight path, annotated photos, and your branding. Auto-sync to Google Drive. Email to your client from your own domain.",
    rule: "Built for working pilots",
  },
];

export default function Features() {
  return (
    <section id="features" className="relative py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-6">
        <div className="max-w-2xl mx-auto text-center mb-16">
          <h2 className="text-sm font-mono font-semibold text-ember-400 uppercase tracking-wider mb-3">
            Compliance is the product
          </h2>
          <h3 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
            Every Part 107 rule, automated.
          </h3>
          <p className="text-lg text-steel-400 leading-relaxed">
            Other apps log flights. IronPilot handles the regulatory workflow
            the FAA actually expects from you — and the client deliverable that
            pays the bills.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="group p-6 rounded-xl bg-ink-800/50 border border-ink-700/50 hover:border-ember-500/30 hover:bg-ink-800 transition"
            >
              <div className="inline-flex p-2.5 rounded-lg bg-ember-500/10 text-ember-400 group-hover:bg-ember-500/20 transition mb-4">
                <f.icon className="w-5 h-5" />
              </div>
              <h4 className="text-lg font-semibold mb-2">{f.title}</h4>
              <p className="text-sm text-steel-400 leading-relaxed mb-3">
                {f.body}
              </p>
              <p className="text-xs font-mono text-steel-500">{f.rule}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
