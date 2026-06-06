import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

interface CTABannerProps {
  remaining: number;
}

export default function CTABanner({ remaining }: CTABannerProps) {
  return (
    <section className="relative py-24 md:py-32 overflow-hidden">
      {/* Background glow */}
      <div className="absolute inset-0 grid-pattern opacity-50" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-ember-500/15 blur-3xl pointer-events-none" />

      <div className="relative max-w-3xl mx-auto px-6 text-center">
        {remaining > 0 ? (
          <>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-ember-500/10 border border-ember-500/30 text-ember-300 text-xs font-mono font-bold mb-6">
              <Sparkles className="w-3 h-3" />
              {remaining} OF 50 FOUNDING SPOTS LEFT
            </div>

            <h2 className="text-4xl md:text-6xl font-bold tracking-tight leading-tight mb-5">
              Lock in <span className="gradient-text">free forever</span>
              <br className="hidden md:block" />
              before the spots fill.
            </h2>

            <p className="text-lg text-steel-300 max-w-xl mx-auto mb-10 leading-relaxed">
              Founding members keep Pro access at no cost, vote on the roadmap,
              and get the founder&apos;s direct line. After spot 50, IronPilot
              Pro is $9.99/mo.
            </p>

            <Link
              href="#claim"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-ember-500 hover:bg-ember-400 text-ink-950 text-base font-bold transition glow-ember"
            >
              Claim my spot
              <ArrowRight className="w-5 h-5" />
            </Link>

            <p className="mt-5 text-xs font-mono text-steel-500">
              No card required · Cancel anytime · Built by a pilot
            </p>
          </>
        ) : (
          <>
            <h2 className="text-4xl md:text-6xl font-bold tracking-tight leading-tight mb-5">
              Join <span className="gradient-text">3,000+ pilots</span>
              <br className="hidden md:block" />
              who already trust IronPilot.
            </h2>

            <p className="text-lg text-steel-300 max-w-xl mx-auto mb-10 leading-relaxed">
              Founding member spots are filled — but Pro access starts at just
              $9.99/mo. First month free, cancel anytime.
            </p>

            <Link
              href="#claim"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-ember-500 hover:bg-ember-400 text-ink-950 text-base font-bold transition glow-ember"
            >
              Start your free trial
              <ArrowRight className="w-5 h-5" />
            </Link>
          </>
        )}
      </div>
    </section>
  );
}
