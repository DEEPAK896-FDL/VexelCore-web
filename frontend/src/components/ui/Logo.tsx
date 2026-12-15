import { Link } from 'react-router';

interface LogoProps {
  showPrototypeTag?: boolean;
  to?: string;
}

export function Logo({ showPrototypeTag = true, to = '/' }: LogoProps) {
  return (
    <Link
      to={to}
      className="inline-flex items-center gap-2.5 rounded-btn focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      aria-label="VexelCore home"
    >
      <svg
        width="28"
        height="28"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="32" height="32" rx="8" fill="#0F172A" />
        <path
          d="M8.5 10.5L16 22.5L23.5 10.5"
          stroke="#FFFFFF"
          strokeWidth="2.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M16 7.5V13.5" stroke="#1E40AF" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="16" cy="13.5" r="2" fill="#059669" />
      </svg>
      <span className="font-display text-lg font-bold tracking-tight text-heading">
        VexelCore
      </span>
      {showPrototypeTag && (
        <span className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wide text-muted">
          Prototype
        </span>
      )}
    </Link>
  );
}
