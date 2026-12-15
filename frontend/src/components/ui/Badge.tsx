import type { ReactNode } from 'react';

type BadgeTone = 'neutral' | 'simulated' | 'projected' | 'target' | 'success' | 'alert' | 'dark';

interface BadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: 'border-border bg-surface text-heading',
  simulated: 'border-amber-200 bg-amber-50 text-amber-900',
  projected: 'border-blue-200 bg-blue-50 text-accent',
  target: 'border-slate-300 bg-slate-100 text-heading',
  success: 'border-emerald-200 bg-emerald-50 text-success',
  alert: 'border-red-200 bg-red-50 text-alert',
  dark: 'border-white/15 bg-white/10 text-slate-200',
};

export function Badge({ children, tone = 'neutral' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded border px-2 py-0.5 font-mono text-[11px] font-medium ${TONE_CLASSES[tone]}`}
    >
      {children}
    </span>
  );
}
