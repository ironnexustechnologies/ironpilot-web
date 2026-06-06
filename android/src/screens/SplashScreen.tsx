import Logo from "@/components/Logo";

export default function SplashScreen() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center bg-ink-950">
      <div className="animate-pulse">
        <Logo className="w-16 h-16 text-ember-400" />
      </div>
      <p className="mt-4 text-sm font-mono text-steel-500">IronPilot</p>
    </div>
  );
}
