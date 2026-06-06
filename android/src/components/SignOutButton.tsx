import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, Loader2 } from "lucide-react";
import { useAuth } from "@/lib/auth";

export default function SignOutButton() {
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const [loading, setLoading] = useState(false);

  async function handleSignOut() {
    setLoading(true);
    await signOut();
    navigate("/login", { replace: true });
  }

  return (
    <button
      onClick={handleSignOut}
      disabled={loading}
      className="w-full py-3 rounded-lg bg-ink-800 hover:bg-ink-700 disabled:opacity-50 text-steel-200 font-medium transition inline-flex items-center justify-center gap-2 border border-ink-700"
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <LogOut className="w-4 h-4" />
      )}
      Sign out
    </button>
  );
}
