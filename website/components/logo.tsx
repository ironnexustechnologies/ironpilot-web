interface LogoProps {
  className?: string;
}

export default function Logo({ className }: LogoProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="IronPilot logo"
    >
      {/* Stylized wing + drone rotor mark */}
      <path
        d="M16 4L4 16L8 18L16 12L24 18L28 16L16 4Z"
        fill="currentColor"
        opacity="0.95"
      />
      <path
        d="M16 14L10 22L16 28L22 22L16 14Z"
        fill="currentColor"
        opacity="0.7"
      />
      <circle cx="16" cy="20" r="2" fill="currentColor" />
    </svg>
  );
}
