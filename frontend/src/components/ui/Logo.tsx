import { Link } from 'react-router';
import { BRAND } from '../../config/brand';

interface LogoProps {
  to?: string;
  dark?: boolean;
}

export function Logo({ to = '/', dark = false }: LogoProps) {
  return (
    <Link
      to={to}
      className="inline-flex items-center gap-2.5 rounded-btn focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      aria-label={`${BRAND.name} home`}
    >
      <svg
        width="30"
        height="30"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Shield-hexagon with circuit-break notch */}
        <path
          d="M18 3L31 9.5V16.5H26.5V19.5H31V20C31 26.6 25.4 31.6 18 33.5C10.6 31.6 5 26.2 5 19V9.5L18 3Z"
          fill={dark ? '#1E293B' : '#0B132B'}
          stroke={dark ? 'rgba(255,255,255,0.22)' : 'none'}
          strokeWidth="1.2"
        />
        <path
          d="M12.5 13.5L18 22.5L23.5 13.5"
          stroke="#FFFFFF"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M18 9.5V14.5M23.5 13.5H27.5"
          stroke="#60A5FA"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx="18" cy="15.5" r="2" fill="#059669" />
      </svg>
      <span
        className={`font-display text-lg font-bold tracking-tight ${
          dark ? 'text-white' : 'text-heading'
        }`}
      >
        {BRAND.name}
      </span>
    </Link>
  );
}
