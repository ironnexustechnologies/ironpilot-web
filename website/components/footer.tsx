import Link from "next/link";
import Logo from "./logo";

export default function Footer() {
  return (
    <footer className="relative border-t border-ink-700/50 mt-24">
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <Logo className="w-8 h-8 text-ember-400" />
              <span className="text-xl font-bold">
                Iron<span className="text-ember-400">Pilot</span>
              </span>
            </Link>
            <p className="text-sm text-steel-400 max-w-sm leading-relaxed mb-4">
              FAA-compliant flight logs, client reports, and the business
              workflow for Part 107 commercial drone pilots.
            </p>
            <p className="text-xs font-mono text-steel-500">
              Built by a Part 107 pilot, for Part 107 pilots.
            </p>
          </div>

          <div>
            <h5 className="text-sm font-semibold text-steel-200 mb-3">
              Product
            </h5>
            <ul className="space-y-2 text-sm text-steel-400">
              <li>
                <Link href="#features" className="hover:text-steel-100 transition">
                  Features
                </Link>
              </li>
              <li>
                <Link href="#pricing" className="hover:text-steel-100 transition">
                  Pricing
                </Link>
              </li>
              <li>
                <Link href="#faq" className="hover:text-steel-100 transition">
                  FAQ
                </Link>
              </li>
              <li>
                <Link href="#claim" className="hover:text-steel-100 transition">
                  Claim founding spot
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h5 className="text-sm font-semibold text-steel-200 mb-3">
              Company
            </h5>
            <ul className="space-y-2 text-sm text-steel-400">
              <li>
                <a
                  href="mailto:hello@ironpilot.pro"
                  className="hover:text-steel-100 transition"
                >
                  Contact
                </a>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-steel-100 transition">
                  Privacy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-steel-100 transition">
                  Terms
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-ink-700/50 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-xs text-steel-500">
            © {new Date().getFullYear()} Iron Nexus Technologies. All rights reserved.
          </p>
          <p className="text-xs font-mono text-steel-500">
            v0.1 · Founding member launch
          </p>
        </div>
      </div>
    </footer>
  );
}
