import Link from "next/link";
import Logo from "@/components/logo";

export const metadata = {
  title: "Privacy Policy",
};

export default function PrivacyPage() {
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

      <article className="max-w-3xl mx-auto px-6 py-12 prose prose-invert">
        <h1 className="text-3xl font-bold mb-2">Privacy Policy</h1>
        <p className="text-sm text-steel-400 mb-8">Last updated: May 14, 2026</p>

        <h2 className="text-xl font-semibold mt-8 mb-3">1. Overview</h2>
        <p className="text-steel-300 leading-relaxed mb-4">
          IronPilot (operated by Iron Nexus Technologies) provides flight logging
          and compliance tools for Part 107 commercial drone pilots. This policy
          explains what we collect, why, and how to control it.
        </p>

        <h2 className="text-xl font-semibold mt-8 mb-3">2. What we collect</h2>
        <ul className="text-steel-300 leading-relaxed list-disc pl-6 space-y-2 mb-4">
          <li>
            <strong>Account info:</strong> email, name, Part 107 certificate
            number (optional), business name (optional).
          </li>
          <li>
            <strong>Flight logs:</strong> telemetry you upload — GPS, altitude,
            speed, battery levels — and the original log files.
          </li>
          <li>
            <strong>Photos:</strong> images you attach to jobs, including
            embedded EXIF data (GPS, timestamp, camera info).
          </li>
          <li>
            <strong>Usage data:</strong> page views, feature interactions, error
            reports. Aggregated and anonymized.
          </li>
        </ul>

        <h2 className="text-xl font-semibold mt-8 mb-3">3. How we use it</h2>
        <p className="text-steel-300 leading-relaxed mb-4">
          Your flight data is used to generate the reports, logs, and analyses
          you request. We never sell your data, never share it with the FAA or
          insurance carriers without your explicit per-event consent, and never
          use it to train AI models that are exposed to other users.
        </p>

        <h2 className="text-xl font-semibold mt-8 mb-3">4. Storage and security</h2>
        <p className="text-steel-300 leading-relaxed mb-4">
          Data is encrypted at rest (AES-256) and in transit (TLS 1.3). Hosted on
          Supabase (AWS US East) with row-level security policies that prevent
          other users from accessing your data.
        </p>

        <h2 className="text-xl font-semibold mt-8 mb-3">5. Third-party services</h2>
        <ul className="text-steel-300 leading-relaxed list-disc pl-6 space-y-2 mb-4">
          <li>Supabase — database, auth, storage</li>
          <li>Resend — transactional email</li>
          <li>Vercel — web hosting</li>
          <li>Stripe — payment processing (if you upgrade to Pro)</li>
        </ul>

        <h2 className="text-xl font-semibold mt-8 mb-3">6. Your rights</h2>
        <p className="text-steel-300 leading-relaxed mb-4">
          You can export, delete, or correct your data at any time from your
          Profile screen. Account deletion permanently removes all jobs, flight
          logs, photos, and reports within 30 days.
        </p>

        <h2 className="text-xl font-semibold mt-8 mb-3">7. Children</h2>
        <p className="text-steel-300 leading-relaxed mb-4">
          IronPilot is not intended for users under 16. Part 107 itself requires
          pilots to be at least 16 years old.
        </p>

        <h2 className="text-xl font-semibold mt-8 mb-3">8. Contact</h2>
        <p className="text-steel-300 leading-relaxed mb-4">
          Questions or data requests:{" "}
          <a
            href="mailto:privacy@ironpilot.pro"
            className="text-ember-400 hover:text-ember-300 underline"
          >
            privacy@ironpilot.pro
          </a>
        </p>

        <p className="text-xs text-steel-500 mt-12">
          Iron Nexus Technologies — Part 107 Remote Pilot
        </p>
      </article>
    </main>
  );
}
