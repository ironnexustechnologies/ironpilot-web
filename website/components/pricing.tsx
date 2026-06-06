import { Check, Sparkles } from "lucide-react";
import Link from "next/link";

interface PricingProps {
  remaining: number;
}

const TIERS = [
  {
    name: "Free",
    price: "$0",
    cadence: "forever",
    description: "For occasional flights and getting your feet wet.",
    features: [
      "1 drone connected",
      "10 flights / month",
      "Manual flight log entry",
      "Basic airspace lookup",
      "Watermarked client reports",
    ],
    cta: "Start free",
    href: "#claim",
    highlight: false,
  },
  {
    name: "Founding Member",
    price: "Free",
    cadence: "forever, locked in",
    description: "First 50 pilots only. In exchange for honest feedback.",
    features: [
      "Everything in Pro, free",
      "Direct line to the founder",
      "Vote on the roadmap",
      "Founding member badge on your reports",
      "$9.99 Pro price locked forever",
    ],
    cta: "Claim founding spot",
    href: "#claim",
    highlight: true,
    badge: "FOUNDING MEMBER",
  },
  {
    name: "Pro",
    price: "$9.99",
    cadence: "/ month",
    description: "Working Part 107 pilots running a real business.",
    features: [
      "Unlimited drones + flights",
      "DJI Cloud sync (auto-import)",
      "AI photo analysis (roofs, solar, etc.)",
      "Branded reports + client portal",
      "Email from your domain",
      "Accident reporting wizard",
      "Maintenance & battery tracking",
      "Stripe invoicing",
    ],
    cta: "Coming Week 1",
    href: "#claim",
    highlight: false,
  },
];

export default function Pricing({ remaining }: PricingProps) {
  return (
    <section id="pricing" className="relative py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-6">
        <div className="max-w-2xl mx-auto text-center mb-16">
          <h2 className="text-sm font-mono font-semibold text-ember-400 uppercase tracking-wider mb-3">
            Honest pricing
          </h2>
          <h3 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
            One job pays for the year.
          </h3>
          <p className="text-lg text-steel-400 leading-relaxed">
            $9.99/mo is less than a single fast-food lunch. The time saved on
            one client report covers it for the month.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {TIERS.map((tier) => (
            <div
              key={tier.name}
              className={`relative p-8 rounded-2xl border ${
                tier.highlight
                  ? "bg-gradient-to-b from-ember-500/10 to-transparent border-ember-500/50 md:-translate-y-4"
                  : "bg-ink-800/40 border-ink-700/50"
              }`}
            >
              {tier.badge && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-ember-500 text-ink-950 text-xs font-mono font-bold">
                    <Sparkles className="w-3 h-3" />
                    {tier.badge}
                  </span>
                </div>
              )}

              <div className="mb-6">
                <h4 className="text-lg font-semibold mb-1">{tier.name}</h4>
                <p className="text-sm text-steel-400">{tier.description}</p>
              </div>

              <div className="mb-8">
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-bold tracking-tight">
                    {tier.price}
                  </span>
                  <span className="text-sm text-steel-400">{tier.cadence}</span>
                </div>
              </div>

              <ul className="space-y-3 mb-8">
                {tier.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-sm">
                    <Check
                      className={`w-4 h-4 mt-0.5 flex-shrink-0 ${
                        tier.highlight ? "text-ember-400" : "text-steel-400"
                      }`}
                    />
                    <span className="text-steel-300">{f}</span>
                  </li>
                ))}
              </ul>

              <Link
                href={tier.href}
                className={`block text-center py-3 rounded-lg font-semibold transition ${
                  tier.highlight
                    ? "bg-ember-500 hover:bg-ember-400 text-ink-950 glow-ember"
                    : "bg-ink-700 hover:bg-ink-600 text-steel-100"
                }`}
              >
                {tier.cta}
                {tier.highlight && remaining > 0 && (
                  <span className="block text-xs font-mono font-normal mt-1 opacity-80">
                    {remaining} of 50 spots left
                  </span>
                )}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
