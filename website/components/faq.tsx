const FAQS = [
  {
    q: "When does IronPilot actually launch?",
    a: "Web app is shipping this week. Android app and live DJI SDK integration in the following 4-6 weeks. iOS once we hit revenue to cover the Apple Developer fee. Founding members get email updates at every milestone.",
  },
  {
    q: "Which drones does IronPilot work with?",
    a: "DJI first — Mavic 3 series, Air 2S/3, Mini 4 Pro, Matrice line, and anything else running DJI Fly or DJI Pilot 2. Autel, Skydio, and Parrot integrations follow in months 2-3. You can also manually upload any flight log file (.txt, .csv, .DAT) from any drone.",
  },
  {
    q: "Why is it 'free for the first 50' instead of just $9.99 from day one?",
    a: "Two reasons: (1) Founding members are partners, not customers — your feedback shapes what gets built. (2) Real testimonials from real pilots are worth more than week-1 revenue. After 50 spots fill, the price is $9.99/mo locked in for everyone who signed up first.",
  },
  {
    q: "Is my flight data private?",
    a: "Yes. Your flight logs, photos, and client data are encrypted at rest and in transit. We never share data with the FAA, insurance carriers, or third parties without your explicit consent. Your data, your business.",
  },
  {
    q: "What if I'm not Part 107 certified yet?",
    a: "IronPilot is built around the Part 107 commercial workflow, but recreational pilots are welcome. We even have a free Part 107 study mode powered by my own exam-prep notes — coming Week 2.",
  },
  {
    q: "Will IronPilot file FAA reports for me?",
    a: "We prepare the report and pre-fill it. You submit it through your FAA DroneZone account — the FAA requires the PIC to file personally. The wizard removes 90% of the friction, but the final click is yours by law.",
  },
];

export default function FAQ() {
  return (
    <section id="faq" className="relative py-24 md:py-32 bg-ink-900/50">
      <div className="max-w-3xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-sm font-mono font-semibold text-ember-400 uppercase tracking-wider mb-3">
            Frequently asked
          </h2>
          <h3 className="text-4xl md:text-5xl font-bold tracking-tight">
            Answers up front.
          </h3>
        </div>

        <div className="space-y-4">
          {FAQS.map((item) => (
            <details
              key={item.q}
              className="group p-6 rounded-xl bg-ink-800/40 border border-ink-700/50 hover:border-ember-500/30 transition"
            >
              <summary className="cursor-pointer text-base font-semibold flex items-center justify-between gap-4 list-none">
                {item.q}
                <span className="text-ember-400 transition-transform group-open:rotate-45 text-xl leading-none flex-shrink-0">
                  +
                </span>
              </summary>
              <p className="mt-4 text-sm text-steel-300 leading-relaxed">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
