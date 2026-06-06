import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let cached: SupabaseClient | null = null;

/**
 * Single Supabase client for the whole app. Auth + data + storage all in one.
 * Uses the public anon key — Row Level Security policies in Postgres handle
 * authorization (each user can only see their own data).
 */
export function supabase(): SupabaseClient {
  if (cached) return cached;

  const url = import.meta.env.VITE_SUPABASE_URL;
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error(
      "Missing Supabase env vars. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local."
    );
  }

  cached = createClient(url, anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      // On native (Capacitor) the WebView URL never changes when a deep link
      // fires — the callback comes through `appUrlOpen` and we handle the
      // code exchange manually in auth.tsx. Letting Supabase try to detect
      // a session in the WebView URL is wrong and can stomp on our flow.
      detectSessionInUrl: false,
      // PKCE is the default in supabase-js v2 but make it explicit so we
      // can reason about which side handles the code_verifier.
      flowType: "pkce",
      storageKey: "ironpilot.auth",
    },
  });

  return cached;
}

/**
 * Backend API base URL — used for things that require a server (Resend email, etc.).
 * For everything else, talk to Supabase directly.
 */
export function apiBase(): string {
  return import.meta.env.VITE_API_BASE_URL || "https://ironpilot.pro";
}
