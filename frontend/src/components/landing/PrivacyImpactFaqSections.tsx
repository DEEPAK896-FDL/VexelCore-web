import * as Accordion from '@radix-ui/react-accordion';
import { ChevronDown } from 'lucide-react';
import { Link } from 'react-router';
import { Badge } from '../ui/Badge';

const FAQ_ITEMS = [
  {
    q: 'Does VexelCore upload customer SMS messages?',
    a: 'No. Intent scoring runs inside the mobile app sandbox, and raw text never leaves the handset.',
  },
  {
    q: 'What data reaches the bank fraud console?',
    a: 'Only a signed JSON vector with risk scores, boolean posture flags, and a hardware attestation ID.',
  },
  {
    q: 'How does it catch sideloaded APK scams?',
    a: 'It checks at payment time whether an unknown app holds AccessibilityService access or suppresses bank notifications.',
  },
  {
    q: 'How does it handle *21* call-forwarding fraud?',
    a: 'It inspects device call-forwarding state so verification calls routed to an attacker raise the risk score.',
  },
  {
    q: 'Will it block legitimate customer transfers?',
    a: 'Two-tier thresholds reserve holds for high composite risk, while medium scores prompt a quick biometric check.',
  },
  {
    q: 'How large is the mobile SDK?',
    a: 'The core SDK targets under 4 MB and under 50 ms on-device inference latency.',
  },
  {
    q: 'Does it require a separate consumer app?',
    a: 'No. VexelCore embeds directly inside your existing Android or iOS banking app.',
  },
  {
    q: 'Can we test the scoring logic right now?',
    a: 'Yes. Use the scanner above or sign in as a guest evaluator to explore every tool.',
  },
];

export default function PrivacyImpactFaqSections() {
  return (
    <>
      {/* 3.11 Privacy */}
      <section className="section-band border-b border-border bg-canvas">
        <div className="mx-auto max-w-content px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="h2-section font-display text-heading">Privacy built into the boundary</h2>
            <p className="mt-3 text-body">
              Raw user messages stay on the handset; only signed scores reach your risk engine.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <div className="rounded-card border border-border bg-surface p-6">
              <h3 className="font-display text-lg font-semibold text-heading">Leaves the phone</h3>
              <ul className="mt-3 space-y-2 text-sm text-body">
                <li>• Numeric intent and composite risk scores</li>
                <li>• Boolean posture flags (accessibility, forwarding, alert hiding)</li>
                <li>• Hardware-attested vector ID signed with ECDSA-P256</li>
              </ul>
            </div>
            <div className="rounded-card border border-emerald-200 bg-emerald-50/60 p-6">
              <h3 className="font-display text-lg font-semibold text-heading">Never leaves</h3>
              <ul className="mt-3 space-y-2 text-sm text-body">
                <li>• Raw SMS bodies, sender contacts, or OTP values</li>
                <li>• Screen contents from banking or messaging apps</li>
                <li>• Customer names, account numbers, or UPI IDs</li>
              </ul>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              <Badge>mTLS pinning</Badge>
              <Badge>AES-GCM</Badge>
              <Badge>Android Keystore</Badge>
              <Badge>App Attest</Badge>
            </div>
            <p className="text-xs text-muted">
              Designed to align with RBI digital payment security controls and OWASP MASVS. Not
              certified.
            </p>
          </div>
        </div>
      </section>

      {/* 3.12 Projected Impact */}
      <section className="section-band border-b border-border bg-surface">
        <div className="mx-auto max-w-content px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h2 className="h2-section font-display text-heading">Projected operational impact</h2>
              <p className="mt-3 text-body">
                Benchmarks modeled for retail banks deploying pre-transaction checks.
              </p>
            </div>
            <Link to="/roi" className="text-sm font-medium text-accent hover:underline">
              Open ROI calculator →
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              { stat: 'Up to 65%', label: 'Lower account-takeover losses' },
              { stat: '80%+', label: 'Faster fraud containment' },
              { stat: '99.4%+', label: 'Legitimate payment pass-through' },
            ].map((tile) => (
              <Link
                key={tile.label}
                to="/roi"
                className="card-lift rounded-card border border-border bg-canvas p-6"
              >
                <Badge tone="projected">Projected</Badge>
                <p className="mt-3 font-display text-3xl font-bold text-heading">{tile.stat}</p>
                <p className="mt-1.5 text-sm font-medium text-body">{tile.label}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3.13 Built for */}
      <section className="section-band border-b border-border bg-canvas">
        <div className="mx-auto max-w-content px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="h2-section font-display text-heading">Built for banking teams</h2>
            <p className="mt-3 text-body">
              Clear visibility for security, fraud operations, and mobile engineering.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                role: 'CISO',
                outcome:
                  'Zero-PII architecture with hardware attestation and mTLS certificate pinning.',
              },
              {
                role: 'Head of Fraud',
                outcome:
                  'Real-time risk vectors and tunable hold thresholds before funds settle.',
              },
              {
                role: 'Mobile Engineering Lead',
                outcome:
                  'Lightweight Kotlin and Swift SDK targeting under 4 MB and 50 ms inference.',
              },
            ].map((card) => (
              <div
                key={card.role}
                className="card-lift rounded-card border border-border bg-surface p-6"
              >
                <h3 className="font-display text-lg font-semibold text-heading">{card.role}</h3>
                <p className="mt-2 text-sm text-body">{card.outcome}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3.14 FAQ (8 questions) */}
      <section className="section-band border-b border-border bg-surface">
        <div className="mx-auto max-w-content px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="h2-section font-display text-heading">Common questions</h2>
            <p className="mt-3 text-body">
              Direct answers on privacy, device posture checks, and mobile integration.
            </p>
          </div>

          <Accordion.Root
            type="single"
            collapsible
            defaultValue="faq-0"
            className="mt-8 divide-y divide-border rounded-card border border-border bg-canvas"
          >
            {FAQ_ITEMS.map((item, idx) => (
              <Accordion.Item key={item.q} value={`faq-${idx}`} className="px-5">
                <Accordion.Header>
                  <Accordion.Trigger className="group flex w-full items-center justify-between gap-4 py-4 text-left font-display text-base font-semibold text-heading">
                    <span>{item.q}</span>
                    <ChevronDown className="h-4 w-4 shrink-0 text-muted transition-transform group-data-[state=open]:rotate-180" />
                  </Accordion.Trigger>
                </Accordion.Header>
                <Accordion.Content className="pb-4 text-sm text-body">
                  {item.a}
                </Accordion.Content>
              </Accordion.Item>
            ))}
          </Accordion.Root>
        </div>
      </section>

      {/* 3.15 Closing CTA */}
      <section className="section-band bg-canvas">
        <div className="mx-auto max-w-content px-4 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-6 rounded-card border border-border bg-surface p-8 shadow-card md:flex-row md:items-center">
            <div>
              <h2 className="font-display text-2xl font-bold text-heading sm:text-3xl">
                Evaluate VexelCore on your payment flow
              </h2>
              <p className="mt-2 max-w-xl text-sm text-body">
                Enter the interactive workspace as a guest evaluator or request pilot SDK access.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/login"
                className="inline-flex h-[44px] items-center rounded-btn bg-primary px-5 text-sm font-medium text-white hover:bg-primary-hover"
              >
                Open workspace
              </Link>
              <Link
                to="/pilot"
                className="inline-flex h-[44px] items-center rounded-btn border border-border bg-canvas px-5 text-sm font-medium text-heading hover:bg-surface"
              >
                Request a pilot
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
