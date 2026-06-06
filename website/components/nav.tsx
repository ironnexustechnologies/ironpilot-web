import Link from "next/link";
import Logo from "./logo";

export default function Nav() {
  return (
    <header className="sticky top-0 z-50 backdrop-blur-md bg-ink-950/70 border-b border-ink-700/50">
      <nav className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <Logo className="w-8 h-8 text-ember-400 group-hover:text-ember-300 transition" />
          <span className="text-xl font-bold tracking-tight">
            Iron<span className="text-ember-400">Pilot</span>
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-8 text-sm text-steel-300">
          <Link href="#features" className="hover:text-steel-100 transition">
            Features
          </Link>
          <Link href="#how" className="hover:text-steel-100 transition">
            How it works
          </Link>
          <Link href="#pricing" className="hover:text-steel-100 transition">
            Pricing
          </Link>
          <Link href="#faq" className="hover:text-steel-100 transition">
            FAQ
          </Link>
        </div>

        <Link
          href="#claim"
          className="px-4 py-2 rounded-lg bg-ember-500 hover:bg-ember-400 text-ink-950 text-sm font-semibold transition"
        >
          Claim spot
        </Link>
      </nav>
    </header>
  );
}
