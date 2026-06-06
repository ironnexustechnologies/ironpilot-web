import Link from "next/link";
import Logo from "@/components/logo";

export const metadata = {
  title: "Terms of Service",
};

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-ink-950 text-steel-100">
      <header className="max-w-3xl mx-auto px-6 py-6 border-b border-ink-700/50">
        <Link href="/" className="inline-flex items-center gap-2">
          <Logo className="w-7 h-7 text-ember-400" />
          <span className="font-bold">
            Iron<span className="text-ember-400">Pilot</span>
          </span>
        </Link>
      </header>

      <article className="max-w-3xl mx-auto px-6 py-12">
        <h1 className="text-3xl font-bold mb-2">Terms of Service</h1>
        <p className="text-sm text-steel-400 mb-8">Last updated: May 14, 2026</p>

        <h2 className="text-xl font-semibold mt-8 mb-3">1. Acceptance</h2>
        <p className="text-steel-300 leading-relaxed mb-4">
          By creating an IronPilot account, you agree to these terms. If you do
          not agree, do not use the service.
        </p>

        <h2 className="text-xl font-semibold mt-8 mb-3">2. The service</h2>
        <p className="text-steel-300 leading-relaxed mb-4">
          IronPilot is a flight-logging and compliance assistant. It does not
          replace the legal responsibilities of the Pilot in Command (PIC) under
          14 CFR Part 107. You remain solely responsible for FAA compliance,
          safe operations, and any reports filed with the FAA.
        </p>

        <h2 className="text-xl font-semibold mt-8 mb-3">3. Compliance disclaimer</h2>
        <p className="text-steel-300 leading-relaxed mb-4">
          IronPilot generates draft compliance records and reports based on the
          data you provide. It is your responsibility to verify accuracy before
          submitting anything to the FAA, insurers, or clients. We provide
          tools; we do not provide legal or regulatory advice.
        </p>

        <h2 className="text-xl font-semibold mt-8 mb-3">4. Founding member terms</h2>
        <p className="text-steel-300 leading-relaxed mb-4">
          Founding members (first 50 signups) receive free access to the Pro
          tier for as long as they maintain an active account. In exchange, we
          may occasionally request feedback or testimonials. Founding member
          status is non-transferable.
        </p>

        <h2 className="text-xl font-semibold mt-8 mb-3">5. Subscription terms</h2>
        <p className="text-steel-300 leading-relaxed mb-4">
          Paid subscriptions are billed monthly via Stripe. You can cancel any
          time; access continues until the end of the current billing period. No
          refunds for partial periods.
        </p>

        <h2 className="text-xl font-semibold mt-8 mb-3">6. Acceptable use</h2>
        <p className="text-steel-300 leading-relaxed mb-4">
          Do not use IronPilot to plan or document illegal drone operations.
          Don&apos;t upload data you don&apos;t own. Don&apos;t attempt to
          circumvent security or access other users&apos; data. We will
          terminate accounts that violate these rules.
        </p>

        <h2 className="text-xl font-semibold mt-8 mb-3">7. Liability</h2>
        <p className="text-steel-300 leading-relaxed mb-4">
          IronPilot is provided &quot;as is.&quot; To the maximum extent
          permitted by law, Iron Nexus Technologies is not liable for indirect,
          incidental, or consequential damages arising from use of the service.
        </p>

        <h2 className="text-xl font-semibold mt-8 mb-3">8. Changes</h2>
        <p className="text-steel-300 leading-relaxed mb-4">
          We may update these terms. Significant changes will be announced via
          email. Continued use after changes constitutes acceptance.
        </p>

        <h2 className="text-xl font-semibold mt-8 mb-3">9. Contact</h2>
        <p className="text-steel-300 leading-relaxed mb-4">
          <a
            href="mailto:hello@ironpilot.pro"
            className="text-ember-400 hover:text-ember-300 underline"
          >
            hello@ironpilot.pro
          </a>
        </p>
      </article>
    </main>
  );
}
