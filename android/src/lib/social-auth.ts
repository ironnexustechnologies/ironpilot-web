import { supabase } from "./supabase";
import { isNativePlatform } from "./utils";

export type OAuthProvider = "google" | "facebook" | "apple";

/**
 * Deep-link scheme returned to by the OAuth flow on Android.
 * Must match the intent-filter in AndroidManifest.xml and the redirect URL
 * configured in Supabase Authentication → URL Configuration.
 */
export const OAUTH_REDIRECT_SCHEME = "pro.ironpilot.app";
export const OAUTH_REDIRECT_URL = `${OAUTH_REDIRECT_SCHEME}://auth/callback`;

/**
 * Kick off an OAuth sign-in flow with a third-party provider.
 *
 * On native (Android): opens a Chrome Custom Tab with the provider's auth page.
 * After the user grants consent, the provider redirects to Supabase's callback,
 * which then redirects to `pro.ironpilot.app://auth/callback#access_token=...`.
 * Android catches that scheme, reopens our app, and the deep-link listener in
 * `auth.tsx` exchanges the tokens for a Supabase session.
 *
 * On web (dev): Supabase redirects in the same window normally.
 */
export async function signInWithOAuth(
  provider: OAuthProvider
): Promise<{ error?: string }> {
  const native = isNativePlatform();

  const redirectTo = native
    ? OAUTH_REDIRECT_URL
    : `${window.location.origin}/`;

  const { data, error } = await supabase().auth.signInWithOAuth({
    provider,
    options: {
      redirectTo,
      skipBrowserRedirect: native, // We open the URL ourselves on native
    },
  });

  if (error) return { error: error.message };

  if (native && data?.url) {
    try {
      const { Browser } = await import("@capacitor/browser");
      // On Android this opens a Chrome Custom Tab. We deliberately do NOT
      // pass `windowName` (web-only) or `presentationStyle` (iOS-only) —
      // bogus options can subtly change tab behavior.
      await Browser.open({ url: data.url });
    } catch (err) {
      console.error("[signInWithOAuth] failed to open browser", err);
      return { error: "Could not open the sign-in window." };
    }
  }

  return {};
}

/**
 * Closes the OAuth in-app browser. Call this after the deep link returns.
 */
export async function closeOAuthBrowser() {
  if (!isNativePlatform()) return;
  try {
    const { Browser } = await import("@capacitor/browser");
    await Browser.close();
  } catch {
    // Already closed — fine.
  }
}

/**
 * Parses the OAuth callback URL into a session payload.
 *
 * Supabase OAuth callbacks come in two shapes depending on the flow:
 *  - PKCE flow (default in supabase-js v2):
 *      pro.ironpilot.app://auth/callback?code=xxx
 *      → caller must call supabase.auth.exchangeCodeForSession(code)
 *  - Implicit flow (legacy):
 *      pro.ironpilot.app://auth/callback#access_token=xxx&refresh_token=yyy
 *      → caller must call supabase.auth.setSession({ access_token, refresh_token })
 *
 * This function reads both the query string and the hash fragment and returns
 * everything it found, so the caller can decide which exchange to perform.
 */
export function parseOAuthCallbackUrl(url: string): {
  access_token?: string;
  refresh_token?: string;
  code?: string;
  error?: string;
} {
  const params = new URLSearchParams();

  const hashIndex = url.indexOf("#");
  if (hashIndex !== -1) {
    const hashParams = new URLSearchParams(url.slice(hashIndex + 1));
    hashParams.forEach((v, k) => params.set(k, v));
  }

  const queryIndex = url.indexOf("?");
  if (queryIndex !== -1) {
    const endIndex = hashIndex !== -1 ? hashIndex : url.length;
    const queryStr = url.slice(queryIndex + 1, endIndex);
    const queryParams = new URLSearchParams(queryStr);
    queryParams.forEach((v, k) => {
      if (!params.has(k)) params.set(k, v);
    });
  }

  return {
    access_token: params.get("access_token") || undefined,
    refresh_token: params.get("refresh_token") || undefined,
    code: params.get("code") || undefined,
    error:
      params.get("error_description") || params.get("error") || undefined,
  };
}
