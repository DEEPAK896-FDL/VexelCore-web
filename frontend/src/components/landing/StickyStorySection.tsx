import { useEffect, useRef, useState } from 'react';
import { Check, Fingerprint, ShieldCheck, MessageSquareWarning, Activity } from 'lucide-react';
import { PhoneFrame } from '../phone/PhoneFrame';
import { Badge } from '../ui/Badge';
import { RiskRing } from '../ui/RiskRing';

interface StoryBeat {
  id: number;
  title: string;
  body: string;
  chips: string[];
}

const BEATS: StoryBeat[] = [
  {
    id: 0,
    title: '1. A lure lands',
    body: 'An urgent KYC or e-challan message arrives on the handset right before a payment.',
    chips: [],
  },
  {
    id: 1,
    title: '2. Intent is scored on the phone',
    body: 'The SDK scores message urgency and lure patterns locally without uploading raw text.',
    chips: ['INT8 TinyBERT', 'Target <50 ms'],
  },
  {
    id: 2,
    title: '3. The phone is audited',
    body: 'VexelCore checks for rogue accessibility services, call forwarding, and suppressed bank alerts.',
    chips: ['AccessibilityService', 'NotificationListenerService', 'TelephonyManager'],
  },
  {
    id: 3,
    title: '4. Signals are fused',
    body: 'Intent and device posture combine into a single weighted score against bank thresholds.',
    chips: ['0.45 intent + 0.55 posture'],
  },
  {
    id: 4,
    title: '5. Payment paused',
    body: 'Inside the bank app, a biometric step-up or hold interrupts the transfer before settlement.',
    chips: ['Biometric circuit breaker'],
  },
  {
    id: 5,
    title: '6. The bank is alerted privately',
    body: 'Only a signed, anonymized risk vector travels to the bank SOC.',
    chips: ['mTLS', 'AES-GCM'],
  },
];

function StoryPhoneScreen({ beat }: { beat: number }) {
  return (
    <PhoneFrame statusLabel="09:41" dark chip="Simulated">
      <div className="flex h-[410px] flex-col justify-between p-4 text-slate-200">
        <div className="border-b border-white/10 pb-2.5">
          <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
            Beat 0{beat + 1} / 06
          </span>
          <p className="font-display text-sm font-semibold text-white">{BEATS[beat].title}</p>
        </div>

        {beat === 0 && (
          <div className="my-auto rounded-lg border border-white/10 bg-midnight-card p-3.5">
            <div className="flex items-center gap-2 font-mono text-xs text-red-400">
              <MessageSquareWarning className="h-4 w-4" />
              VM-BNKALR
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              Urgent: Your KYC is pending. Account will be suspended tonight. Update PAN at
              bit.ly/kyc-now
            </p>
          </div>
        )}

        {beat === 1 && (
          <div className="my-auto flex flex-col items-center rounded-lg border border-white/10 bg-midnight-card p-4 text-center">
            <RiskRing score={0.84} label="SMISHING" size={104} />
            <p className="mt-3 font-mono text-xs text-slate-300">
              On-device intent score: 0.84
            </p>
          </div>
        )}

        {beat === 2 && (
          <div className="my-auto space-y-2.5">
            {[
              { label: 'Accessibility access', status: 'Flagged' },
              { label: 'Call forwarding (*21*)', status: 'Active' },
              { label: 'Hidden bank alerts', status: 'Detected' },
            ].map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between rounded-lg border border-white/10 bg-midnight-card px-3 py-2.5 text-xs"
              >
                <span className="flex items-center gap-2 text-slate-200">
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  {row.label}
                </span>
                <span className="font-mono text-[11px] text-amber-300">{row.status}</span>
              </div>
            ))}
          </div>
        )}

        {beat === 3 && (
          <div className="my-auto space-y-3 rounded-lg border border-white/10 bg-midnight-card p-4">
            <div className="flex justify-between font-mono text-xs">
              <span className="text-slate-400">Composite risk</span>
              <span className="font-semibold text-red-400">0.78 / 1.00</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div className="h-full w-[78%] bg-red-500" />
            </div>
            <div className="flex justify-between font-mono text-[10px] text-slate-400">
              <span>0.35 Step-up</span>
              <span>0.65 Hold</span>
            </div>
          </div>
        )}

        {beat === 4 && (
          <div className="my-auto rounded-lg border border-blue-500/40 bg-midnight-card p-4 text-center">
            <Fingerprint className="mx-auto h-8 w-8 text-blue-400" />
            <p className="mt-2 font-display text-sm font-semibold text-white">
              Payment paused · ₹48,200
            </p>
            <p className="mt-1 text-xs text-slate-300">
              Biometric confirmation required before transfer leaves.
            </p>
          </div>
        )}

        {beat === 5 && (
          <div className="my-auto space-y-2.5 rounded-lg border border-emerald-500/30 bg-midnight-card p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
              <Activity className="h-4 w-4" />
              Signed risk vector delivered
            </div>
            <pre className="overflow-x-auto font-mono text-[11px] text-slate-300">
              {`{\n  "score": 0.78,\n  "decision": "hold",\n  "pii": false\n}`}
            </pre>
          </div>
        )}

        <div className="flex items-center justify-between border-t border-white/10 pt-2.5 font-mono text-[10px] text-slate-400">
          <span className="inline-flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            Sandbox active
          </span>
          <span>Zero raw text uploaded</span>
        </div>
      </div>
    </PhoneFrame>
  );
}

export default function StickyStorySection() {
  const [activeBeat, setActiveBeat] = useState(0);
  const beatRefs = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute('data-beat'));
            if (!Number.isNaN(idx)) setActiveBeat(idx);
          }
        }
      },
      { rootMargin: '-35% 0px -45% 0px', threshold: 0.1 },
    );

    beatRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="how-it-works"
      className="section-band midnight-dot-grid border-b border-white/10 text-slate-300"
    >
      <div className="mx-auto max-w-content px-4 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="h2-section font-display text-white">How VexelCore works</h2>
          <p className="mt-3 text-slate-300">
            Six on-device steps run inside your mobile app before money leaves the account.
          </p>
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-12">
          {/* Sticky phone on desktop */}
          <div className="hidden lg:col-span-5 lg:block">
            <div className="sticky top-24">
              <StoryPhoneScreen beat={activeBeat} />
            </div>
          </div>

          {/* 6 beats */}
          <div className="space-y-6 lg:col-span-7">
            {BEATS.map((beat, idx) => (
              <div
                key={beat.id}
                ref={(el) => {
                  beatRefs.current[idx] = el;
                }}
                data-beat={idx}
                onClick={() => setActiveBeat(idx)}
                className={`cursor-pointer rounded-card border p-6 transition-colors ${
                  activeBeat === idx
                    ? 'border-blue-400/50 bg-midnight-card'
                    : 'border-white/10 bg-midnight-card/60 hover:border-white/25'
                }`}
              >
                <h3 className="font-display text-xl font-semibold text-white">{beat.title}</h3>
                <p className="mt-2 text-sm text-slate-300">{beat.body}</p>
                {beat.chips.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {beat.chips.map((chip) => (
                      <Badge key={chip} tone="dark">
                        {chip}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
