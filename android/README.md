# IronPilot Mobile

The actual IronPilot Android app — a fully self-contained React SPA that ships in the APK. When users download IronPilot from Google Play, they install **this** as a real Android app.

## How it relates to `ironpilot/`

```
Part 107/
├── ironpilot/          ← Marketing site at ironpilot.pro (the website users see before installing)
│                          + backend API routes (Resend email, future Stripe webhooks)
│                          Deploy to Vercel
│
└── ironpilot-mobile/   ← This project. The Android app itself.
                            All UI bundled into the APK. Talks to Supabase directly
                            and calls ironpilot.pro/api/* for server-only bits.
                            Wraps with Capacitor → ships to Google Play.
```

The two projects share nothing at build time. They communicate over HTTPS at runtime: the mobile app reads/writes Supabase directly (RLS handles authorization), and hits `ironpilot.pro/api/*` for anything that needs a server secret (like sending an email via Resend).

## Stack

- **Vite + React 18 + TypeScript** — modern SPA, fast HMR in dev
- **React Router v6** — client-side routing inside the APK
- **Tailwind CSS** — styling
- **@supabase/supabase-js** — direct DB + auth + storage from the device
- **Capacitor 6** — wraps the static build into a real Android APK with native plugins (camera, share, filesystem, geolocation, preferences)

## Local development

```bash
cd ironpilot-mobile
npm install
cp .env.example .env.local
# Paste your Supabase URL + anon key

npm run dev
# Open http://localhost:5173
```

The dev server is the SPA. You'll sign up, create jobs, log flights — same UX as in the APK, just in a browser tab.

## Building the Android APK

See **[ANDROID_BUILD.md](./ANDROID_BUILD.md)** for the complete walkthrough.

Quick version:

```bash
npm install
npm run build                # Builds the SPA into dist/
npx cap add android          # First time only — generates the native shell
npm run android:sync         # Copies dist/ into the Android project
npx cap open android         # Opens Android Studio
```

Then in Android Studio: Build → Generate Signed Bundle → upload `.aab` to Google Play.

## Project structure

```
ironpilot-mobile/
├── index.html                  Vite entrypoint
├── vite.config.ts              Vite config (alias @ → src/)
├── capacitor.config.ts         Native shell config (webDir: dist/)
├── tailwind.config.ts          Brand palette (ink/ember/steel)
├── tsconfig.json
│
├── src/
│   ├── main.tsx                React root + Router provider
│   ├── App.tsx                 Routes (auth-gated)
│   ├── index.css               Tailwind + global styles + print rules
│   │
│   ├── lib/
│   │   ├── supabase.ts         Single Supabase client (auth + data + storage)
│   │   ├── auth.tsx            React context for the current user
│   │   ├── native.ts           Capacitor plugin wrappers (camera, share, etc.)
│   │   ├── speech.ts           Web Speech API wrapper
│   │   ├── flight-log-parser.ts  DJI .txt/.csv parser
│   │   └── utils.ts            cn(), isNativePlatform(), formatters
│   │
│   ├── components/
│   │   ├── Logo.tsx
│   │   ├── AppHeader.tsx       Top bar with back button
│   │   ├── BottomNav.tsx       4-tab bottom navigation
│   │   ├── EmptyState.tsx      Zero-state hero
│   │   ├── SignOutButton.tsx
│   │   ├── VoiceInput.tsx      Textarea + mic button (Web Speech)
│   │   ├── DroneSelector.tsx   Reusable drone dropdown
│   │   └── CustomFieldsRenderer.tsx  Renders user-defined custom fields
│   │
│   └── screens/
│       ├── SplashScreen.tsx
│       ├── LoginScreen.tsx · SignupScreen.tsx
│       ├── JobsScreen.tsx · NewJobScreen.tsx · JobDetailScreen.tsx
│       ├── UploadFlightScreen.tsx · LogFlightScreen.tsx · ReportScreen.tsx
│       ├── FlightsScreen.tsx · FlightDetailScreen.tsx
│       ├── PhotosScreen.tsx
│       ├── ProfileScreen.tsx
│       ├── DronesScreen.tsx · NewDroneScreen.tsx
│       └── CustomFieldsScreen.tsx
```

## What's included

The app boots offline-capable (all UI in the APK). On first launch:

1. **Splash screen** (native Capacitor splash → React splash while auth resolves)
2. **Sign up / log in** (Supabase Auth — password + magic link)
3. **Jobs tab** — list, create, detail with action grid
4. **Flight log capture** — two ways:
   - **DJI log upload** — native file picker reads from SD card / Downloads, parses telemetry, flags §107.51 violations
   - **Manual entry** — drone selector, time, altitude, speed, GPS (with "use my location" button), Part 107 compliance checklist, voice notes, custom fields
5. **Flight detail** — stats grid, compliance flags, takeoff GPS with Google Maps link
6. **Client report** — printable HTML "document" view, save as PDF via the device print dialog, native share sheet
7. **Profile tab** — pilot info, stats, fleet management, custom field settings, sign out
8. **Drones screen** — add/manage your fleet with quick-fill chips for the 11 most common drones
9. **Custom fields editor** — user-defined fields (text/number/select/multi/bool/date/time), drag-style reorder

## Environment variables

| Variable | Required | What it does |
| -------- | -------- | ------------ |
| `VITE_SUPABASE_URL` | Yes | Your Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Yes | Public anon key (safe to bundle — RLS protects data) |
| `VITE_API_BASE_URL` | No | Backend base URL (default: https://ironpilot.pro) |

Bundled into the APK at build time. Anon key is public-safe because Supabase RLS policies enforce per-user data access.

## Database

Same Supabase project as the marketing site. Run all three migrations from `../ironpilot/supabase/migrations/`:

1. `001_initial.sql` — waitlist table (used by the marketing site)
2. `002_jobs_flights.sql` — profiles, jobs, flight_logs, photos, reports
3. `003_drones_custom_fields.sql` — drones, custom_field_definitions

Then in Supabase Storage, create 3 private buckets: `flight-logs`, `photos`, `reports`.

## License

Proprietary. Iron Nexus Technologies, 2026.
