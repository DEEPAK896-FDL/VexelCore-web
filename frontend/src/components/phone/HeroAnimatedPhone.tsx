import { useEffect, useState } from 'react';
import { ShieldCheck, Fingerprint, MessageSquareWarning } from 'lucide-react';
import { PhoneFrame } from './PhoneFrame';
import { RiskRing } from '../ui/RiskRing';

type Phase = 'sms' | 'scoring' | 'paused';

export function HeroAnimatedPhone({ dark = false }: { dark?: boolean }) {
  const [phase, setPhase] = useState<Phase>(() =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'paused'
      : 'sms',
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches) {
      return;
    }

    const cycle = () => {
      setPhase('sms');
      const t1 = window.setTimeout(() => setPhase('scoring'), 1600);
      const t2 = window.setTimeout(() => setPhase('paused'), 3400);
      return [t1, t2];
    };

    let timers = cycle();
    const interval = window.setInterval(() => {
      timers.forEach(clearTimeout);
      timers = cycle();
    }, 6800);

    return () => {
      timers.forEach(clearTimeout);
      clearInterval(interval);
    };
  }, []);

  const ringScore = phase === 'sms' ? 0.14 : phase === 'scoring' ? 0.62 : 0.89;

  return (
    <div className="relative">
      <PhoneFrame statusLabel="09:41" dark={dark}>
        <div className="flex h-[400px] flex-col justify-between p-3.5">
          {/* Top SMS card */}
          <div className="rounded-lg border border-border bg-canvas p-3 shadow-card">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-heading">
                <MessageSquareWarning className="h-3.5 w-3.5 text-alert" />
                VM-BNKALR
              </span>
              <span className="font-mono text-[10px] text-muted">Just now</span>
            </div>
            <p className="mt-1.5 text-xs leading-snug text-body">
              URGENT: Your KYC will be suspended tonight. Update PAN at{' '}
              <span className="underline decoration-alert/60">bit.ly/kyc-now</span> to avoid freeze.
            </p>
          </div>

          {/* On-device evaluation */}
          <div className="my-2 flex flex-col items-center rounded-lg border border-border bg-canvas p-3 text-center">
            <span className="font-mono text-[10px] uppercase tracking-wider text-muted">
              On-device risk check
            </span>
            <div className="mt-2">
              <RiskRing
                score={ringScore}
                label={phase === 'paused' ? 'HOLD' : 'SCORING'}
                size={92}
              />
            </div>
            <p className="mt-2 font-mono text-[11px] text-body">
              {phase === 'sms' && 'Reading local intent signals…'}
              {phase === 'scoring' && 'Coercive KYC + short link matched'}
              {phase === 'paused' && 'Threshold crossed · Zero PII uploaded'}
            </p>
          </div>

          {/* Payment paused banner */}
          <div
            className={`rounded-lg border p-3 transition-colors duration-200 ${
              phase === 'paused'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                : 'border-border bg-canvas text-muted'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {phase === 'paused' ? (
                  <ShieldCheck className="h-4 w-4 text-success" />
                ) : (
                  <Fingerprint className="h-4 w-4 text-accent" />
                )}
                <span className="text-xs font-semibold text-heading">
                  {phase === 'paused' ? 'Payment paused · ₹48,200' : 'UPI Transfer · ₹48,200'}
                </span>
              </div>
              <span className="font-mono text-[10px] uppercase">
                {phase === 'paused' ? 'Biometric check' : 'Pending'}
              </span>
            </div>
          </div>
        </div>
      </PhoneFrame>
      <p className="mt-3 text-center font-mono text-xs text-muted">
        Simulated device sequence · On-device SDK prototype
      </p>
    </div>
  );
}
