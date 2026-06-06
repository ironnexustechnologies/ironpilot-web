import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import Nav from "@/components/nav";
import Footer from "@/components/footer";

export const metadata = {
  title: "Welcome aboard — IronPilot founding member",
};

export default function ThanksPage({
  searchParams,
}: {
  searchParams: { member?: string };
}) {
  const memberNumber = searchParams.member;

  return (
    <main>
      <Nav />
      <section className="min-h-[80vh] flex items-center justify-center px-6 py-24">
        <div className="max-w-2xl text-center">
          <div className="inline-flex p-4 rounded-full bg-ember-500/10 mb-8">
            <CheckCircle2 className="w-12 h-12 text-ember-400" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-6">
            You&apos;re in.
          </h1>
          {memberNumber && (
            <p className="text-xl text-steel-300 mb-4">
              Founding member <span className="gradient-text font-mono font-bold">#{memberNumber}</span> of 50.
            </p>
          )}
          <p className="text-lg text-steel-400 mb-10 max-w-xl mx-auto leading-relaxed">
            Check your inbox for a confirmation email. We&apos;ll ping you the moment
            the app is ready — likely within a week. Founding members keep free
            access forever in exchange for honest feedback.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/"
              className="px-6 py-3 rounded-lg bg-ink-700 hover:bg-ink-600 text-steel-100 font-medium transition"
            >
              Back to home
            </Link>
            <a
              href="https://twitter.com/intent/tweet?text=Just%20claimed%20my%20founding%20member%20spot%20at%20IronPilot%20%E2%80%94%20FAA-compliant%20flight%20logs%20for%20Part%20107%20pilots.%20https%3A%2F%2Fironpilot.pro"
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 rounded-lg bg-ember-500 hover:bg-ember-600 text-ink-950 font-semibold transition"
            >
              Share on X
            </a>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
