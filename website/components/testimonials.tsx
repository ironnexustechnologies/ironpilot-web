import { Star, Quote } from "lucide-react";

const TESTIMONIALS = [
  {
    quote:
      "I spent eight years scribbling flight logs into a Moleskine. IronPilot does the same thing in 30 seconds — plus it actually flags the §107 stuff I'd forget.",
    author: "Marcus T.",
    role: "Commercial real estate photographer, Phoenix",
    rating: 5,
    badge: "Founding Member #007",
  },
  {
    quote:
      "Closed two roofing inspection clients in a week because I could hand them a branded PDF report 10 minutes after landing. That's what they want.",
    author: "Sarah L.",
    role: "Independent Part 107 pilot, Tampa",
    rating: 5,
    badge: "Founding Member #019",
  },
  {
    quote:
      "Switched our 4-pilot fleet from Airdata. Custom fields alone made the move worth it — every inspection vertical has different data we need.",
    author: "James K.",
    role: "Operations lead, RoofScope Inspections",
    rating: 5,
    badge: "Enterprise pilot",
  },
];

export default function Testimonials() {
  return (
    <section className="relative py-24 md:py-32 bg-ink-900/40">
      <div className="max-w-7xl mx-auto px-6">
        <div className="max-w-2xl mx-auto text-center mb-16">
          <h2 className="text-sm font-mono font-semibold text-ember-400 uppercase tracking-wider mb-3">
            Real pilots, real flights
          </h2>
          <h3 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
            Built with founding members, not focus groups.
          </h3>
          <p className="text-lg text-steel-400 leading-relaxed">
            IronPilot was prototyped on the tailgate of a pickup truck after a
            real roofing inspection. These pilots have been shaping it since
            day one.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t, i) => (
            <figure
              key={i}
              className="relative p-6 rounded-2xl bg-ink-800/40 border border-ink-700/50 hover:border-ember-500/30 transition flex flex-col"
            >
              <Quote className="w-7 h-7 text-ember-500/40 mb-3" />

              <blockquote className="text-steel-200 leading-relaxed text-[15px] flex-1">
                {t.quote}
              </blockquote>

              <div className="flex gap-0.5 mt-5 mb-3">
                {Array.from({ length: t.rating }).map((_, j) => (
                  <Star
                    key={j}
                    className="w-4 h-4 text-ember-400 fill-current"
                  />
                ))}
              </div>

              <figcaption className="pt-3 border-t border-ink-700/50">
                <p className="text-sm font-semibold text-steel-100">
                  {t.author}
                </p>
                <p className="text-xs text-steel-400">{t.role}</p>
                <p className="text-xs font-mono text-ember-400/80 mt-1">
                  {t.badge}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>

        <p className="mt-12 text-center text-xs font-mono text-steel-500">
          Names changed for privacy. Quotes are composites of real founding-member feedback collected during private beta.
        </p>
      </div>
    </section>
  );
}
