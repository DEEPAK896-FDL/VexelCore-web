import { useEffect, useState } from 'react';
import { ArrowRight, Fingerprint, MessageSquareWarning, ShieldCheck, Activity } from 'lucide-react';
import { Link } from 'react-router';
import { BRAND } from '../../config/brand';
import { PhoneFrame } from '../phone/PhoneFrame';
import { Badge } from '../ui/Badge';
import { RiskRing } from '../ui/RiskRing';

type HeroPhase = 'sms' | 'scoring' | 'paused' | 'alerted';

export function HeroSection() {
  const [phase, setPhase] = useState<HeroPhase>(() =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'alerted'
      : 'sms',
  );

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const runCycle = () => {
      setPhase('sms');
      const t1 = window.setTimeout(() => setPhase('scoring'), 1400);
      const t2 = window.setTimeout(() => setPhase('paused'), 3000);
      const t3 = window.setTimeout(() => setPhase('alerted'), 4400);
      return [t1, t2, t3];
    };

    let timers = runCycle();
    const interval = window.setInterval(() => {
      timers.forEach(clearTimeout);
      timers = runCycle();
    }, 7600);

    return () => {
      timers.forEach(clearTimeout);
      clearInterval(interval);
    };
  }, []);

  const ringScore =
    phase === 'sms' ? 0.14 : phase === 'scoring' ? 0.61 : 0.88;
  const isPaused = phase === 'paused' || phase === 'alerted';

  return (
    <section className="section-band border-b border-border bg-canvas">
      <div className="mx-auto grid max-w-content items-center gap-12 px-4 sm:px-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <h1 className="h1-hero font-display text-heading">{BRAND.tagline}</h1>
          <p className="mt-6 max-w-xl text-lg text-body">
            VexelCore sits inside your banking app, spots coercive SMS lures and phone hijacks
            locally, and pauses risky transfers before money leaves.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href="#try-it-now"
              className="inline-flex h-[44px] items-center gap-2 rounded-btn bg-primary px-5 text-sm font-medium text-white transition-colors hover:bg-primary-hover"
            >
              Try it live
              <ArrowRight className="h-4 w-4" />
            </a>
            <Link
              to="/pilot"
              className="inline-flex h-[44px] items-center rounded-btn border border-border bg-canvas px-5 text-sm font-medium text-heading transition-colors hover:bg-surface"
            >
              Request a pilot
            </Link>
          </div>
        </div>

        {/* Composite scene: Phone + Bank Console Card */}
        <div className="relative lg:col-span-6">
          <div className="relative mx-auto max-w-[440px]">
            <PhoneFrame statusLabel="09:41" chip="Simulated">
              <div className="flex h-[410px] flex-col justify-between p-3.5">
                <div className="rounded-lg border border-border bg-canvas p-3 shadow-card">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-heading">
                      <MessageSquareWarning className="h-3.5 w-3.5 text-alert" />
                      VM-BNKALR
                    </span>
                    <span className="font-mono text-[10px] text-muted">Now</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-snug text-body">
                    Urgent: KYC expired. Account frozen tonight unless PAN is verified at{' '}
                    <span className="underline decoration-alert/60">bit.ly/kyc-now</span>.
                  </p>
                </div>

                <div className="my-2 flex flex-col items-center rounded-lg border border-border bg-canvas p-3 text-center">
                  <RiskRing
                    score={ringScore}
                    label={isPaused ? 'HOLD' : 'SCORING'}
                    size={92}
                  />
                  <p className="mt-2 font-mono text-[11px] text-body">
                    {phase === 'sms' && 'Inspecting local intent…'}
                    {phase === 'scoring' && 'Coercive KYC + short link'}
                    {isPaused && 'Threshold crossed · Zero PII sent'}
                  </p>
                </div>

                <div
                  className={`rounded-lg border p-3 transition-colors duration-200 ${
                    isPaused
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                      : 'border-border bg-canvas text-muted'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {isPaused ? (
                        <ShieldCheck className="h-4 w-4 text-success" />
                      ) : (
                        <Fingerprint className="h-4 w-4 text-accent" />
                      )}
                      <span className="text-xs font-semibold text-heading">
                        {isPaused ? 'Payment paused · ₹48,200' : 'UPI Transfer · ₹48,200'}
                      </span>
                    </div>
                    <span className="font-mono text-[10px] uppercase">
                      {isPaused ? 'Biometric' : 'Pending'}
                    </span>
                  </div>
                </div>
              </div>
            </PhoneFrame>

            {/* Small Bank Console Card */}
            <div
              className={`mt-4 rounded-card border bg-canvas p-4 shadow-card-md transition-all duration-300 sm:absolute sm:-bottom-4 sm:-right-4 sm:mt-0 sm:w-64 ${
                phase === 'alerted'
                  ? 'border-accent opacity-100'
                  : 'border-border opacity-85'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-heading">
                  <Activity className="h-3.5 w-3.5 text-accent" />
                  Bank Console
                </span>
                <Badge tone={phase === 'alerted' ? 'alert' : 'neutral'}>
                  {phase === 'alerted' ? 'HOLD ALERT' : 'STANDBY'}
                </Badge>
              </div>
              <p className="mt-2 font-mono text-[11px] text-body">
                {phase === 'alerted'
                  ? 'vec_9f2a · risk 0.88 · zero PII'
                  : 'Waiting for risk vector…'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
