import type { ReactNode } from 'react';
import { Wifi, BatteryFull } from 'lucide-react';

interface PhoneFrameProps {
  children: ReactNode;
  statusLabel?: string;
  dark?: boolean;
  chip?: string;
}

export function PhoneFrame({
  children,
  statusLabel = '09:41',
  dark = false,
  chip,
}: PhoneFrameProps) {
  return (
    <div
      className={`relative mx-auto w-full max-w-[320px] rounded-[38px] border-[7px] p-2.5 ${
        dark
          ? 'border-slate-700 bg-slate-900 shadow-lg'
          : 'border-[#0B132B] bg-canvas shadow-lg'
      }`}
    >
      {chip && (
        <span className="absolute -right-2 -top-2 z-10 rounded border border-amber-200 bg-amber-50 px-2 py-0.5 font-mono text-[10px] font-medium text-amber-900 shadow-sm">
          {chip}
        </span>
      )}
      <div
        className={`flex items-center justify-between px-3.5 pb-2 pt-1 ${
          dark ? 'text-slate-200' : 'text-heading'
        }`}
      >
        <span className="font-mono text-[11px] font-medium">{statusLabel}</span>
        <div
          className={`h-4 w-20 rounded-full ${dark ? 'bg-slate-950' : 'bg-[#0B132B]'}`}
          aria-hidden="true"
        />
        <div className="flex items-center gap-1.5">
          <Wifi className="h-3 w-3" strokeWidth={1.75} />
          <BatteryFull className="h-3.5 w-3.5" strokeWidth={1.75} />
        </div>
      </div>
      <div
        className={`min-h-[410px] overflow-hidden rounded-[26px] border ${
          dark ? 'border-white/10 bg-slate-950' : 'border-border bg-surface'
        }`}
      >
        {children}
      </div>
    </div>
  );
}
