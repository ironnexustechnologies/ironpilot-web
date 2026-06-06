import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://ironpilot.pro"
  ),
  title: {
    default: "IronPilot — FAA-compliant flight logs for Part 107 pilots",
    template: "%s | IronPilot",
  },
  description:
    "Auto-generated flight logs, weather decoding, airspace checks, and branded client reports for commercial drone pilots. Built by a Part 107 pilot.",
  keywords: [
    "Part 107",
    "drone flight log",
    "FAA compliance",
    "DJI flight log",
    "commercial drone pilot",
    "drone software",
    "drone business",
  ],
  authors: [{ name: "Iron Nexus" }],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    title: "IronPilot — FAA-compliant flight logs in 30 seconds",
    description:
      "Auto-generated flight logs, weather decoding, and branded client reports for Part 107 commercial pilots. Free forever for the first 50 founding members.",
    siteName: "IronPilot",
  },
  twitter: {
    card: "summary_large_image",
    title: "IronPilot — FAA-compliant flight logs",
    description:
      "Auto-generated flight logs and client reports for Part 107 pilots.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: "/",
  },
  category: "technology",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable}`}>
      <body className="min-h-screen bg-ink-950 text-steel-100 antialiased">
        {children}
      </body>
    </html>
  );
}
