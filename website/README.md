# IronPilot — Marketing Site + Backend API

Public-facing website at **ironpilot.pro**. Premium landing page, founding-member waitlist, privacy/terms, and the API endpoints the mobile app needs for server-only operations.

The actual Android app lives in **`../ironpilot-mobile/`** — a separate Vite + React SPA bundled into the Google Play APK. The two projects are independent at build time and communicate over HTTPS at runtime.

## What this project ships

- **Premium landing page** — 9 sections: hero · trust bar · features · painted phone mockups · how-it-works · testimonials · pricing · FAQ · CTA banner · footer
- **Founding-member waitlist** — Supabase-backed, live "X of 50 left" counter, Resend confirmation emails
- **Privacy + Terms** — Google Play submission ready
- **SEO** — `robots.txt`, `sitemap.xml`, JSON-LD structured data, auto-generated 1200×630 Open Graph image, favicon, Apple touch icon
- **Custom 404** — branded "signal lost" page
- **Backend API** — `/api/waitlist` (more land as the app grows)

## Stack

Next.js 14 · TypeScript · Tailwind · Supabase · Resend · Vercel

## Local development

```bash
npm install
cp .env.local.example .env.local
# Paste Supabase + Resend keys
npm run dev
# http://localhost:3000
```

## Day 0 setup

| Service | What you set up | Cost |
| ------- | --------------- | ---- |
| Cloudflare Registrar | Buy `ironpilot.pro` | ~$11/yr |
| Vercel | Connect GitHub, deploy | Free tier |
| Supabase | Project + 3 migrations + 3 storage buckets | Free tier |
| Resend | Verify `ironpilot.pro` domain | Free tier (100/day) |
| Stripe | Activate account (test mode OK to start) | Free |
| Google Play Developer | $25 one-time | $25 |
| DJI Developer Portal | Mobile SDK V5 key request | Free, 1-2 wk wait |

## Deploy

```bash
git init && git add . && git commit -m "v1.0"
git remote add origin https://github.com/your-username/ironpilot.git
git push -u origin main
```

Then https://vercel.com/new → import → Deploy → paste env vars → connect `ironpilot.pro` domain.

## Project structure

```
ironpilot/
├── app/
│   ├── page.tsx                Landing (9 sections, JSON-LD)
│   ├── layout.tsx              Metadata + fonts
│   ├── globals.css
│   ├── thanks/page.tsx         Post-signup
│   ├── privacy/page.tsx        Play Store legal
│   ├── terms/page.tsx          Play Store legal
│   ├── not-found.tsx           Custom 404 ("signal lost")
│   ├── robots.ts               SEO crawler rules
│   ├── sitemap.ts              Auto-generated sitemap.xml
│   ├── opengraph-image.tsx     Auto-generated 1200×630 share image
│   ├── icon.tsx                Auto-generated favicon
│   ├── apple-icon.tsx          Auto-generated iOS home-screen icon
│   └── api/
│       └── waitlist/route.ts
│
├── components/
│   ├── nav.tsx · hero.tsx · trust-bar.tsx · features.tsx
│   ├── app-showcase.tsx        Painted phone mockups (3 actual screens)
│   ├── how-it-works.tsx · testimonials.tsx · pricing.tsx · faq.tsx
│   ├── cta-banner.tsx · footer.tsx · store-badges.tsx
│   ├── waitlist-form.tsx · logo.tsx
│
├── lib/
│   ├── supabase.ts             Re-exports admin client
│   ├── supabase/admin.ts       Service-role client (API routes only)
│   └── resend.ts               Welcome email
│
├── supabase/migrations/
│   ├── 001_initial.sql         Waitlist
│   ├── 002_jobs_flights.sql    Jobs, flights, photos, reports
│   └── 003_drones_custom_fields.sql  Drones, custom fields
│
├── scripts/
│   └── cleanup-legacy.sh       Removes pre-refactor mobile-UI files
│
├── package.json                Trimmed: marketing-only deps
└── README.md
```

## Cleanup leftover mobile-UI files

If you still have `app/app/`, `middleware.ts`, `capacitor.config.ts`, or the mobile-only libs from before the architecture split:

```bash
npm run cleanup
```

Removes them safely (idempotent). Then `npm install` to refresh `node_modules` against the trimmed dependencies.

## API routes

| Route | What it does |
| ----- | ------------ |
| `POST /api/waitlist` | Add to founding-member waitlist, send Resend confirmation, assign member number |

Coming:
- `POST /api/reports/email` — send a PDF report to a client (called from mobile app)
- `POST /api/stripe/webhook` — handle subscription events

## License

Proprietary. Iron Nexus Technologies, 2026.
