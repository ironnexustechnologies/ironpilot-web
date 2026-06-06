import { Upload, Cog, Send } from "lucide-react";

const STEPS = [
  {
    n: "01",
    icon: Upload,
    title: "Connect or upload",
    body: "Link your DJI account for automatic Cloud API sync, or drag-drop a flight log file. Works with Mavic 3, Air 3, Mini 4 Pro, Matrice — anything on DJI Fly or DJI Pilot 2.",
  },
  {
    n: "02",
    icon: Cog,
    title: "We do the paperwork",
    body: "IronPilot parses telemetry, fetches the METAR for your launch coordinates, identifies airspace class, flags anomalies, and generates the Part-107 flight log entry.",
  },
  {
    n: "03",
    icon: Send,
    title: "Deliver to your client",
    body: "One tap creates a branded PDF report. Sync to Google Drive. Email it from your own domain. Done before you pack up the controller.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how" className="relative py-24 md:py-32 bg-ink-900/50">
      <div className="max-w-7xl mx-auto px-6">
        <div className="max-w-2xl mx-auto text-center mb-16">
          <h2 className="text-sm font-mono font-semibold text-ember-400 uppercase tracking-wider mb-3">
            How it works
          </h2>
          <h3 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
            Truck to inbox in three steps.
          </h3>
          <p className="text-lg text-steel-400 leading-relaxed">
            From the moment your props stop spinning, you&apos;re minutes away
            from a finished client deliverable.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {STEPS.map((s, i) => (
            <div key={s.n} className="relative">
              {/* Connecting line (desktop only) */}
              {i < STEPS.length - 1 && (
                <div className="hidden md:block absolute top-12 left-[60%] right-0 h-px bg-gradient-to-r from-ember-500/40 to-transparent" />
              )}

              <div className="relative">
                <div className="inline-flex items-center gap-3 mb-4">
                  <span className="text-3xl font-mono font-bold gradient-text">
                    {s.n}
                  </span>
                  <div className="inline-flex p-2 rounded-lg bg-ember-500/10 text-ember-400">
                    <s.icon className="w-5 h-5" />
                  </div>
                </div>
                <h4 className="text-xl font-semibold mb-2">{s.title}</h4>
                <p className="text-sm text-steel-400 leading-relaxed">
                  {s.body}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
