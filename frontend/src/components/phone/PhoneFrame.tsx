import type { ReactNode } from 'react';

interface PhoneFrameProps {
  children: ReactNode;
  statusLabel?: string;
}

export function PhoneFrame({ children, statusLabel = '9:41' }: PhoneFrameProps) {
  return (
    <div className="mx-auto w-full max-w-[310px] rounded-[34px] border-[6px] border-[#0F172A] bg-canvas p-2.5 shadow-card">
      <div className="flex items-center justify-between px-3 pb-2 pt-1">
        <span className="font-mono text-[11px] font-medium text-heading">{statusLabel}</span>
        <div className="h-3.5 w-16 rounded-full bg-[#0F172A]" aria-hidden="true" />
        <span className="font-mono text-[10px] text-muted">5G</span>
      </div>
      <div className="min-h-[400px] overflow-hidden rounded-[22px] border border-border bg-surface">
        {children}
      </div>
    </div>
  );
}
