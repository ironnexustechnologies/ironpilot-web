import { ShieldCheck, Lock, FileCheck2, Award } from "lucide-react";

const TRUST_POINTS = [
  {
    icon: ShieldCheck,
    label: "Built by an FAA-certified Part 107 Remote Pilot",
  },
  {
    icon: FileCheck2,
    label: "Compliant with 14 CFR Part 107",
  },
  {
    icon: Lock,
    label: "Encrypted in transit & at rest · AES-256",
  },
  {
    icon: Award,
    label: "Your data, your business — never sold",
  },
];

export default function TrustBar() {
  return (
    <section className="relative py-12 border-y border-ink-700/30 bg-ink-900/30">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-4 text-center">
          {TRUST_POINTS.map((p) => (
            <div
              key={p.label}
              className="flex flex-col items-center gap-2.5 group"
            >
              <p.icon
                className="w-6 h-6 text-ember-400 group-hover:text-ember-300 transition"
                strokeWidth={1.75}
              />
              <p className="text-xs text-steel-400 leading-snug max-w-[180px]">
                {p.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
