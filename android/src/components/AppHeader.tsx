import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";

interface AppHeaderProps {
  title: string;
  back?: string;
  action?: ReactNode;
}

export default function AppHeader({ title, back, action }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-40 bg-ink-950/90 backdrop-blur-md border-b border-ink-700/50 safe-top">
      <div className="flex items-center justify-between px-4 py-3 h-14">
        <div className="flex items-center gap-2 min-w-0">
          {back && (
            <Link
              to={back}
              className="p-2 -ml-2 rounded-lg hover:bg-ink-800 transition"
              aria-label="Back"
            >
              <ArrowLeft className="w-5 h-5 text-steel-300" />
            </Link>
          )}
          <h1 className="text-lg font-semibold truncate">{title}</h1>
        </div>
        {action && <div className="flex-shrink-0">{action}</div>}
      </div>
    </header>
  );
}
