import { ShieldCheck, Zap, FileCheck2 } from "lucide-react";
import WaitlistForm from "./waitlist-form";
import StoreBadges from "./store-badges";

interface HeroProps {
  foundingMemberCount: number;
  remaining: number;
}

export default function Hero({ foundingMemberCount, remaining }: HeroProps) {
  return (
    <section className="relative grid-pattern overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 pt-20 pb-28 md:pt-32 md:pb-40">
        <div className="max-w-4xl mx-auto text-center animate-fade-in">
          {/* Founding member badge */}
          {remaining > 0 && (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-ember-500/10 border border-ember-500/30 text-ember-300 text-xs font-mono font-semibold mb-8">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-ember-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-ember-400"></span>
              </span>
              FOUNDING MEMBER LAUNCH · {remaining} OF 50 SPOTS LEFT
            </div>
          )}

          {/* Headline */}
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight leading-[1.05] mb-6">
            FAA-compliant flight logs
            <br />
            in <span className="gradient-text">30 seconds.</span>
          </h1>

          {/* Subhead */}
          <p className="text-lg md:text-xl text-steel-300 max-w-2xl mx-auto leading-relaxed mb-10">
            Upload your DJI flight log. IronPilot auto-generates a Part-107-compliant
            record, decodes the weather, checks airspace, and ships a branded client
            report — ready to email.
          </p>

          {/* Trust strip */}
          <div className="flex flex-wrap justify-center gap-6 mb-12 text-sm text-steel-400">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-ember-400" />
              <span>Built by a Part 107 pilot</span>
            </div>
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-ember-400" />
              <span>DJI Cloud API ready</span>
            </div>
            <div className="flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-ember-400" />
              <span>14 CFR Part 107 §1.10 compliant</span>
            </div>
          </div>

          {/* Waitlist form */}
          <div id="claim" className="max-w-md mx-auto">
            <WaitlistForm remaining={remaining} />
            <p className="mt-4 text-xs text-steel-500">
              {foundingMemberCount > 0
                ? `${foundingMemberCount} pilot${foundingMemberCount === 1 ? "" : "s"} already claimed their spot. `
                : ""}
              First 50 pilots get free access forever. No card required.
            </p>
          </div>

          {/* Store badges */}
          <div className="mt-14 flex flex-col items-center">
            <p className="text-xs font-mono text-steel-500 uppercase tracking-wider mb-3">
              The mobile app
            </p>
            <StoreBadges live={false} />
          </div>
        </div>
      </div>
    </section>
  );
}
