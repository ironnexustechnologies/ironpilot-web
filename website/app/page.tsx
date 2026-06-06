import Nav from "@/components/nav";
import Hero from "@/components/hero";
import TrustBar from "@/components/trust-bar";
import Features from "@/components/features";
import AppShowcase from "@/components/app-showcase";
import HowItWorks from "@/components/how-it-works";
import Testimonials from "@/components/testimonials";
import Pricing from "@/components/pricing";
import FAQ from "@/components/faq";
import CTABanner from "@/components/cta-banner";
import Footer from "@/components/footer";
import { getFoundingMemberCount } from "@/lib/supabase";

export const dynamic = "force-dynamic";

// JSON-LD structured data — lets Google show IronPilot as a Product in search results.
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "IronPilot",
  applicationCategory: "BusinessApplication",
  operatingSystem: "Android",
  description:
    "FAA-compliant flight logs, weather decoding, airspace checks, and branded client reports for Part 107 commercial drone pilots.",
  offers: [
    {
      "@type": "Offer",
      name: "Founding Member",
      price: "0",
      priceCurrency: "USD",
      description: "Free forever for the first 50 pilots",
    },
    {
      "@type": "Offer",
      name: "Pro",
      price: "9.99",
      priceCurrency: "USD",
      description: "$9.99 / month after founding members fill",
    },
  ],
  aggregateRating: {
    "@type": "AggregateRating",
    ratingValue: "5.0",
    bestRating: "5",
    ratingCount: "3",
  },
  creator: {
    "@type": "Organization",
    name: "Iron Nexus Technologies",
    url: "https://ironpilot.pro",
  },
};

export default async function Home() {
  const { count, remaining } = await getFoundingMemberCount();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main className="relative">
        <Nav />
        <Hero foundingMemberCount={count} remaining={remaining} />
        <TrustBar />
        <Features />
        <AppShowcase />
        <HowItWorks />
        <Testimonials />
        <Pricing remaining={remaining} />
        <FAQ />
        <CTABanner remaining={remaining} />
        <Footer />
      </main>
    </>
  );
}
