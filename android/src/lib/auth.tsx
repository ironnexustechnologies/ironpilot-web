import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "./supabase";
import { isNativePlatform } from "./utils";
import {
  closeOAuthBrowser,
  parseOAuthCallbackUrl,
  OAUTH_REDIRECT_SCHEME,
} from "./social-auth";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  /** Error from the most recent OAuth deep-link exchange, surfaced to the UI. */
  oauthError: string | null;
  clearOAuthError: () => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  oauthError: null,
  clearOAuthError: () => {},
  signOut: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [oauthError, setOAuthError] = useState<string | null>(null);

  // Guard against handling the same callback URL twice (cold-start launch
  // URL can also arrive as an appUrlOpen event).
  const handledUrls = useRef<Set<string>>(new Set());

  useEffect(() => {
    const sb = supabase();

    /**
     * Process a deep-link OAuth callback URL: parses, closes the in-app
     * browser, exchanges the auth code (or sets tokens) for a Supabase
     * session, then verifies the session actually landed.
     */
    async function handleOAuthCallback(url: string) {
      if (!url.startsWith(`${OAUTH_REDIRECT_SCHEME}://`)) {
        console.log("[oauth] URL does not match our scheme, ignoring:", url);
        return;
      }

      if (handledUrls.current.has(url)) {
        console.log("[oauth] URL already handled, skipping");
        return;
      }
      handledUrls.current.add(url);

      await closeOAuthBrowser();

      const parsed = parseOAuthCallbackUrl(url);
      console.log("[oauth] parsed callback:", {
        has_code: !!parsed.code,
        has_access_token: !!parsed.access_token,
        has_refresh_token: !!parsed.refresh_token,
        error: parsed.error,
      });

      if (parsed.error) {
        console.error("[oauth] provider returned error:", parsed.error);
        setOAuthError(parsed.error);
        return;
      }

      // PKCE flow: exchange the auth code for a session
      if (parsed.code) {
        console.log("[oauth] exchanging code for session…");
        const { data, error: exchangeError } =
          await sb.auth.exchangeCodeForSession(parsed.code);
        if (exchangeError) {
          console.error(
            "[oauth] exchangeCodeForSession failed:",
            exchangeError.message,
            exchangeError
          );
          setOAuthError(
            `Sign-in failed: ${exchangeError.message}. Try again.`
          );
          return;
        }
        console.log("[oauth] session established for:", data?.user?.email);
        // Belt-and-suspenders: don't rely solely on onAuthStateChange — push
        // the user into React state ourselves so the router flips immediately.
        if (data?.user) setUser(data.user);
        setOAuthError(null);
        return;
      }

      // Implicit flow: set the session directly from URL hash tokens
      if (parsed.access_token && parsed.refresh_token) {
        console.log("[oauth] setting session from URL tokens…");
        const { data, error: setError } = await sb.auth.setSession({
          access_token: parsed.access_token,
          refresh_token: parsed.refresh_token,
        });
        if (setError) {
          console.error(
            "[oauth] setSession failed:",
            setError.message,
            setError
          );
          setOAuthError(`Sign-in failed: ${setError.message}. Try again.`);
          return;
        }
        console.log("[oauth] session established for:", data?.user?.email);
        if (data?.user) setUser(data.user);
        setOAuthError(null);
        return;
      }

      console.warn(
        "[oauth] callback URL had no code, no tokens, and no error — nothing to do"
      );
      setOAuthError("Sign-in did not complete. Please try again.");
    }

    // Pick up the existing session if any
    sb.auth.getUser().then(({ data }) => {
      setUser(data.user);
      setLoading(false);
    });

    // Listen for sign-in / sign-out / token refresh
    const {
      data: { subscription },
    } = sb.auth.onAuthStateChange((event, session) => {
      console.log("[auth] state change:", event, "user:", session?.user?.email);
      setUser(session?.user || null);
    });

    // Deep-link handler — fires when Android reopens the app via our custom URL scheme
    // after a Google/Facebook OAuth flow completes.
    let unlistenOauth: (() => void) | undefined;
    if (isNativePlatform()) {
      (async () => {
        try {
          const { App: CapacitorApp } = await import("@capacitor/app");

          // Register the listener FIRST so we don't miss the event while
          // we're still checking getLaunchUrl.
          const handle = await CapacitorApp.addListener(
            "appUrlOpen",
            ({ url }) => {
              console.log("[oauth] appUrlOpen fired with URL:", url);
              handleOAuthCallback(url);
            }
          );
          unlistenOauth = () => {
            handle.remove();
          };

          // Then check if the app was *launched* by a deep link (cold-start case)
          const launchUrl = await CapacitorApp.getLaunchUrl();
          if (launchUrl?.url) {
            console.log("[oauth] launched via URL:", launchUrl.url);
            handleOAuthCallback(launchUrl.url);
          }
        } catch (err) {
          console.error("[oauth] failed to wire deep-link handler:", err);
        }
      })();
    }

    return () => {
      subscription.unsubscribe();
      unlistenOauth?.();
    };
  }, []);

  async function signOut() {
    await supabase().auth.signOut();
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        oauthError,
        clearOAuthError: () => setOAuthError(null),
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
