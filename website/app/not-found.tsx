import Link from "next/link";
import { Plane, ArrowRight, Home } from "lucide-react";
import Logo from "@/components/logo";

export const metadata = {
  title: "Lost the signal — 404",
  description: "This page doesn't exist. Let's get you back on course.",
};

export default function NotFound() {
  return (
    <main className="min-h-screen bg-ink-950 text-steel-100 flex flex-col">
      <header className="px-6 py-6 border-b border-ink-700/50">
        <Link href="/" className="inline-flex items-center gap-2 group">
          <Logo className="w-7 h-7 text-ember-400 group-hover:text-ember-300 transition" />
          <span className="font-bold">
            Iron<span className="text-ember-400">Pilot</span>
          </span>
        </Link>
      </header>

      <section className="flex-1 flex flex-col items-center justify-center px-6 py-16 text-center">
        <div className="relative mb-8">
          <Plane
            className="w-20 h-20 text-ember-400 mx-auto opacity-90"
            style={{ transform: "rotate(20deg)" }}
          />
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 text-xs font-mono text-steel-500">
            SIGNAL LOST
          </div>
        </div>

        <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-3">
          <span className="gradient-text">404</span>
        </h1>
        <h2 className="text-xl md:text-2xl font-semibold mb-3">
          This page is out of range.
        </h2>
        <p className="text-steel-400 max-w-md mx-auto mb-10 leading-relaxed">
          Either the link was mistyped or the page never existed. Let&apos;s get you back to known airspace.
        </p>

        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            href="/"
            className="px-6 py-3 rounded-lg bg-ember-500 hover:bg-ember-400 text-ink-950 font-semibold transition inline-flex items-center justify-center gap-2 glow-ember"
          >
            <Home className="w-4 h-4" />
            Back to home
          </Link>
          <Link
            href="/#claim"
            className="px-6 py-3 rounded-lg bg-ink-800 hover:bg-ink-700 text-steel-100 font-medium transition inline-flex items-center justify-center gap-2 border border-ink-700"
          >
            Claim founding spot
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <p className="mt-12 text-xs font-mono text-steel-500">
          14 CFR §107.31 — Visual line of sight aircraft operation
        </p>
      </section>
    </main>
  );
}
