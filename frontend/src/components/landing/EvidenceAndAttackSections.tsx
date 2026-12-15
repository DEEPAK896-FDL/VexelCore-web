import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { ExternalLink } from 'lucide-react';
import { VERIFIED_EVIDENCE } from '../../data/evidence';

function AnimatedStat({ target, suffix, prefix = '' }: { target: number; suffix: string; prefix?: string }) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const [val, setVal] = useState(() =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? target
      : 0,
  );

  useEffect(() => {
    if (!inView) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const start = performance.now();
    const duration = 900;
    let raf = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      setVal(Math.round(target * progress));
      if (progress < 1) {
        raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, target]);

  return (
    <span ref={ref}>
      {prefix}
      {val.toLocaleString('en-IN')}
      {suffix}
    </span>
  );
}

const EVIDENCE_COUNTERS = [
  { target: 22846, prefix: '₹', suffix: ' Cr', item: VERIFIED_EVIDENCE[0] },
  { target: 22495, prefix: '₹', suffix: ' Cr', item: VERIFIED_EVIDENCE[1] },
  { target: 53, prefix: '', suffix: '.8L+', item: VERIFIED_EVIDENCE[2] },
  { target: 11158, prefix: '₹', suffix: ' Cr+', item: VERIFIED_EVIDENCE[3] },
];

const ATTACK_STEPS = [
  {
    step: '1. The Bait',
    sentence: 'An urgent KYC, e-challan, or delivery message pressures the customer to act within minutes.',
    icon: (
      <svg viewBox="0 0 64 48" className="h-12 w-16" fill="none" aria-hidden="true">
        <rect x="6" y="8" width="52" height="32" rx="6" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
        <path d="M12 16L32 28L52 16" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    step: '2. The Trap',
    sentence: 'The victim taps a lookalike link, installs an APK, or dials a *21* forwarding code.',
    icon: (
      <svg viewBox="0 0 64 48" className="h-12 w-16" fill="none" aria-hidden="true">
        <rect x="18" y="4" width="28" height="40" rx="5" fill="#F8FAFC" stroke="#0B132B" strokeWidth="2" />
        <circle cx="32" cy="24" r="7" stroke="#D97706" strokeWidth="2" />
        <path d="M32 20V25" stroke="#D97706" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    step: '3. The Silence',
    sentence: 'Malware hides bank alerts or forwards verification calls so the customer sees nothing.',
    icon: (
      <svg viewBox="0 0 64 48" className="h-12 w-16" fill="none" aria-hidden="true">
        <path d="M20 34H44L40 28V20C40 15.6 36.4 12 32 12C27.6 12 24 15.6 24 20V28L20 34Z" fill="#F8FAFC" stroke="#64748B" strokeWidth="2" />
        <line x1="14" y1="10" x2="50" y2="38" stroke="#DC2626" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    step: '4. The Drain',
    sentence: 'A coerced UPI or IMPS transfer clears in seconds before anyone notices.',
    icon: (
      <svg viewBox="0 0 64 48" className="h-12 w-16" fill="none" aria-hidden="true">
        <rect x="8" y="12" width="48" height="24" rx="5" fill="#FEF2F2" stroke="#DC2626" strokeWidth="2" />
        <path d="M24 24H44M44 24L38 18M44 24L38 30" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
];

const DEFENSE_GAPS = [
  {
    title: 'Backend rules fire after OTP',
    body: 'Server engines only inspect the transfer after the customer has already been coerced into approving it.',
  },
  {
    title: 'Telecom filters miss encrypted apps',
    body: 'Network SMS blocks cannot see links shared over messaging apps or sideloaded APK overlays.',
  },
  {
    title: 'Users bypass OS install warnings',
    body: 'Scammers coach victims step-by-step on voice calls to tap through system permission prompts.',
  },
];

export default function EvidenceAndAttackSections() {
  return (
    <>
      {/* 3.2 Evidence Strip */}
      <section className="section-band border-b border-border bg-surface">
        <div className="mx-auto max-w-content px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="h2-section font-display text-heading">
              Reported digital payment fraud keeps climbing
            </h2>
            <p className="mt-3 text-body">
              Official Indian cyber-crime figures show why pre-transaction protection matters.
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {EVIDENCE_COUNTERS.map(({ target, prefix, suffix, item }) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.25 }}
                className="card-lift rounded-card border border-border bg-canvas p-5"
              >
                <p className="font-display text-3xl font-bold text-heading">
                  <AnimatedStat target={target} prefix={prefix} suffix={suffix} />
                </p>
                <p className="mt-2 text-sm font-medium text-heading">{item.metric}</p>
                <a
                  href={item.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
                >
                  {item.sourceLabel}
                  <ExternalLink className="h-3 w-3" />
                </a>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 3.3 The Attack */}
      <section className="section-band border-b border-border bg-canvas">
        <div className="mx-auto max-w-content px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="h2-section font-display text-heading">How a typical drain unfolds</h2>
            <p className="mt-3 text-body">
              Attackers combine social engineering with device-level tricks in four quick steps.
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {ATTACK_STEPS.map((item) => (
              <div
                key={item.step}
                className="card-lift rounded-card border border-border bg-surface p-6"
              >
                {item.icon}
                <h3 className="mt-4 font-display text-lg font-semibold text-heading">
                  {item.step}
                </h3>
                <p className="mt-2 text-sm text-body">{item.sentence}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3.4 Why today's defenses miss it */}
      <section className="section-band border-b border-border bg-surface">
        <div className="mx-auto max-w-content px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="h2-section font-display text-heading">Why existing defenses miss it</h2>
            <p className="mt-3 text-body">
              Server-side fraud checks cannot see the coercion happening on the handset.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {DEFENSE_GAPS.map((gap) => (
              <div
                key={gap.title}
                className="card-lift rounded-card border border-border bg-canvas p-6"
              >
                <h3 className="font-display text-lg font-semibold text-heading">{gap.title}</h3>
                <p className="mt-2 text-sm text-body">{gap.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
