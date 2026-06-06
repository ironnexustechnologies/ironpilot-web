import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Mail, Lock, User, ArrowRight, Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth";
import Logo from "@/components/Logo";
import SocialButton from "@/components/SocialButton";

export default function SignupScreen() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const next = searchParams.get("next") || "/jobs";

  const { oauthError, clearOAuthError } = useAuth();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmSent, setConfirmSent] = useState(false);

  // Surface any error from the OAuth deep-link handler.
  useEffect(() => {
    if (oauthError) setError(oauthError);
  }, [oauthError]);

  // Clear any stale OAuth error when the screen unmounts.
  useEffect(() => () => clearOAuthError(), [clearOAuthError]);

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setLoading(true);

    const { data, error: signUpError } = await supabase().auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: {
        data: { full_name: fullName.trim() },
        emailRedirectTo: `${window.location.origin}/jobs`,
      },
    });

    if (signUpError) {
      setError(signUpError.message);
      setLoading(false);
      return;
    }

    if (data.session) {
      navigate(next, { replace: true });
    } else {
      setConfirmSent(true);
      setLoading(false);
    }
  }

  if (confirmSent) {
    return (
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-8">
        <div className="max-w-sm w-full text-center p-6 rounded-xl bg-ember-500/10 border border-ember-500/30">
          <Mail className="w-10 h-10 text-ember-400 mx-auto mb-3" />
          <h2 className="text-lg font-semibold mb-2">Confirm your email</h2>
          <p className="text-sm text-steel-300">
            We sent a confirmation link to{" "}
            <span className="font-mono">{email}</span>.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 flex flex-col px-6 py-8 safe-top">
      <div className="flex items-center gap-2 mb-12">
        <Logo className="w-8 h-8 text-ember-400" />
        <span className="text-lg font-bold">
          Iron<span className="text-ember-400">Pilot</span>
        </span>
      </div>

      <div className="flex-1 flex flex-col justify-center max-w-sm w-full mx-auto">
        <h1 className="text-3xl font-bold tracking-tight mb-2">Start logging.</h1>
        <p className="text-steel-400 mb-8">
          Free forever for founding members. No card required.
        </p>

        {/* Social sign-up — hidden in v1 until OAuth deep-link is fixed.
            Set VITE_ENABLE_OAUTH=true in .env.local to re-enable. */}
        {import.meta.env.VITE_ENABLE_OAUTH === "true" && (
          <>
            <div className="space-y-2.5 mb-6">
              <SocialButton provider="google" onError={setError} />
              <SocialButton provider="facebook" onError={setError} />
            </div>

            <div className="relative flex items-center mb-6">
              <div className="flex-grow border-t border-ink-700" />
              <span className="px-3 text-xs text-steel-500 uppercase tracking-wider">
                or with email
              </span>
              <div className="flex-grow border-t border-ink-700" />
            </div>
          </>
        )}

        <form onSubmit={handleSignup} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-steel-300 mb-1.5">
              Your name
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-steel-500" />
              <input
                type="text"
                autoComplete="name"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                disabled={loading}
                placeholder="Alex Pilot"
                className="ip-input pl-10"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-steel-300 mb-1.5">
              Email
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-steel-500" />
              <input
                type="email"
                inputMode="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                placeholder="pilot@example.com"
                className="ip-input pl-10"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-steel-300 mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-steel-500" />
              <input
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                placeholder="8+ characters"
                className="ip-input pl-10"
              />
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-sm text-red-300"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-lg bg-ember-500 hover:bg-ember-400 disabled:opacity-50 text-ink-950 font-semibold transition inline-flex items-center justify-center gap-2 glow-ember"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                Create account
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <p className="mt-8 text-sm text-steel-400 text-center">
          Already signed up?{" "}
          <Link
            to={`/login${next ? `?next=${encodeURIComponent(next)}` : ""}`}
            className="text-ember-400 hover:text-ember-300 font-medium"
          >
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
