import { Link } from "react-router-dom";
import type { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  cta?: { label: string; to: string };
}

export default function EmptyState({
  icon: Icon,
  title,
  description,
  cta,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center px-6 py-16">
      <div className="inline-flex p-4 rounded-full bg-ember-500/10 mb-5">
        <Icon className="w-8 h-8 text-ember-400" />
      </div>
      <h2 className="text-xl font-semibold mb-2">{title}</h2>
      <p className="text-sm text-steel-400 mb-8 max-w-sm leading-relaxed">
        {description}
      </p>
      {cta && (
        <Link
          to={cta.to}
          className="px-6 py-3 rounded-lg bg-ember-500 hover:bg-ember-400 text-ink-950 font-semibold transition glow-ember"
        >
          {cta.label}
        </Link>
      )}
    </div>
  );
}
