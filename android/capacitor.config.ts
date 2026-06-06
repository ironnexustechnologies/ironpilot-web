import type { CapacitorConfig } from "@capacitor/cli";

/**
 * IronPilot Android app — Capacitor wraps the Vite SPA bundled in dist/.
 *
 * The app is fully self-contained: all screens load locally from the APK.
 * Data syncs to Supabase directly over HTTPS. Server-side bits (Resend,
 * future Stripe webhooks) live at ironpilot.pro/api/*.
 */
const config: CapacitorConfig = {
  appId: "pro.ironpilot.app",
  appName: "IronPilot",
  webDir: "dist",
  bundledWebRuntime: false,

  // No `server.url` — that would load from a URL. We bundle instead.
  // For local dev with live reload:
  //   server: { url: "http://10.0.2.2:5173", cleartext: true }
  // and run `npm run dev` separately.

  android: {
    backgroundColor: "#0A0E14",
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: true,
  },

  plugins: {
    SplashScreen: {
      launchShowDuration: 1200,
      launchAutoHide: true,
      backgroundColor: "#0A0E14",
      androidSplashResourceName: "splash",
      androidScaleType: "CENTER_CROP",
      showSpinner: false,
      splashFullScreen: true,
      splashImmersive: true,
    },
    StatusBar: {
      style: "DARK",
      backgroundColor: "#0A0E14",
    },
  },
};

export default config;
