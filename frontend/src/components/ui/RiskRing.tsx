interface RiskRingProps {
  score: number; // 0 to 1
  label: string;
  size?: number;
}

export function RiskRing({ score, label, size = 116 }: RiskRingProps) {
  const clamped = Math.min(1, Math.max(0, score));
  const pct = Math.round(clamped * 100);
  const strokeWidth = 9;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - clamped);

  const strokeColor =
    pct >= 65 ? '#DC2626' : pct >= 35 ? '#D97706' : '#059669';
  const textColor =
    pct >= 65 ? 'text-alert' : pct >= 35 ? 'text-warning' : 'text-success';

  return (
    <div
      className="relative inline-flex flex-col items-center justify-center"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`Risk score ${pct} out of 100, verdict ${label}`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#E2E8F0"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{ transition: 'stroke-dashoffset 260ms ease, stroke 200ms ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className={`font-mono text-2xl font-semibold leading-none ${textColor}`}>
          {pct}
        </span>
        <span className="mt-1 font-mono text-[10px] font-medium uppercase tracking-wider text-muted">
          / 100
        </span>
      </div>
    </div>
  );
}
