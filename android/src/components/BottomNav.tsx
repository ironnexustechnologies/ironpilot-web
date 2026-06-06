import { Link, useLocation } from "react-router-dom";
import { ClipboardList, Plane, Camera, User, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface Tab {
  to: string;
  label: string;
  icon: LucideIcon;
  match: (p: string) => boolean;
}

const TABS: Tab[] = [
  { to: "/jobs", label: "Jobs", icon: ClipboardList, match: (p) => p.startsWith("/jobs") },
  { to: "/flights", label: "Flights", icon: Plane, match: (p) => p.startsWith("/flights") },
  { to: "/photos", label: "Photos", icon: Camera, match: (p) => p.startsWith("/photos") },
  { to: "/profile", label: "Profile", icon: User, match: (p) => p.startsWith("/profile") || p.startsWith("/drones") || p.startsWith("/settings") },
];

export default function BottomNav() {
  const { pathname } = useLocation();

  return (
    <nav className="sticky bottom-0 z-40 bg-ink-900/95 backdrop-blur-md border-t border-ink-700/50 safe-bottom">
      <div className="grid grid-cols-4 max-w-md mx-auto">
        {TABS.map((tab) => {
          const isActive = tab.match(pathname);
          const Icon = tab.icon;
          return (
            <Link
              key={tab.to}
              to={tab.to}
              className={cn(
                "flex flex-col items-center justify-center py-2.5 transition-colors",
                isActive ? "text-ember-400" : "text-steel-400 hover:text-steel-200"
              )}
            >
              <Icon className="w-5 h-5 mb-1" strokeWidth={isActive ? 2.5 : 2} />
              <span className={cn("text-xs", isActive ? "font-semibold" : "font-medium")}>
                {tab.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
