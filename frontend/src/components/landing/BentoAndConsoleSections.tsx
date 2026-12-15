import { useEffect, useState } from 'react';
import * as Tabs from '@radix-ui/react-tabs';
import {
  Activity,
  ArrowRight,
  BellOff,
  Fingerprint,
  Lock,
  MessageSquareWarning,
  PhoneForwarded,
  Smartphone,
} from 'lucide-react';
import { Link } from 'react-router';
import { vexelApi } from '../../lib/api/client';
import type { SocEvent } from '../../lib/api/types';
import { Badge } from '../ui/Badge';
import { CodeBlock } from '../ui/CodeBlock';

const CAPABILITIES = [
  {
    icon: MessageSquareWarning,
    title: 'Coercive intent scoring',
    desc: 'Spots KYC, challan, and utility threats on the phone.',
    chip: '0.84 risk',
  },
  {
    icon: Smartphone,
    title: 'OS posture audit',
    desc: 'Detects unknown apps holding accessibility privileges.',
    chip: 'Accessibility',
  },
  {
    icon: PhoneForwarded,
    title: 'USSD forwarding guard',
    desc: 'Flags active *21* call forwarding before OTPs route away.',
    chip: '*21* check',
  },
  {
    icon: BellOff,
    title: 'Silent-alert detection',
    desc: 'Catches notification listeners hiding bank debit alerts.',
    chip: 'Alert check',
  },
  {
    icon: Fingerprint,
    title: 'Biometric circuit breaker',
    desc: 'Pauses medium-to-high-risk transfers for user confirmation.',
    chip: 'Step-up',
  },
  {
    icon: Lock,
    title: 'Zero-PII telemetry',
    desc: 'Sends only signed scores and flags over pinned mTLS.',
    chip: 'ECDSA-P256',
  },
];

const KOTLIN_CODE = `VexelCore.init(applicationContext, VexelConfig(stepUp = 0.35f, hold = 0.65f))

val result = VexelCore.evaluatePayment(amountInr = 48_200, channel = Channel.UPI)
when (result.decision) {
  Decision.ALLOW -> submitTransfer()
  Decision.STEP_UP -> promptBiometric(result.signedVector)
  Decision.HOLD -> pauseAndNotifySoc(result.signedVector)
}`;

const SWIFT_CODE = `VexelCore.configure(VexelConfig(stepUp: 0.35, hold: 0.65))

let result = await VexelCore.evaluatePayment(amountInr: 48_200, channel: .upi)
switch result.decision {
case .allow: submitTransfer()
case .stepUp: promptBiometric(vector: result.signedVector)
case .hold: pauseAndNotifySoc(vector: result.signedVector)
}`;

const TIMELINE = [
  { week: 'Days 1–3', label: 'Add SDK & configure mTLS pin' },
  { week: 'Days 4–7', label: 'Hook evaluatePayment() into checkout' },
  { week: 'Days 8–10', label: 'Connect SOC risk-vector webhook' },
  { week: 'Days 11–14', label: 'Shadow-mode QA & rollout' },
];

export default function BentoAndConsoleSections() {
  const [events, setEvents] = useState<SocEvent[]>([]);

  useEffect(() => {
    const stop = vexelApi.streamEvents((evt) => {
      setEvents((prev) => [evt, ...prev].slice(0, 4));
    });
    return () => stop();
  }, []);

  return (
    <>
      {/* 3.8 Capabilities Bento Grid */}
      <section className="section-band border-b border-border bg-surface">
        <div className="mx-auto max-w-content px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="h2-section font-display text-heading">
              Six layers of pre-transaction defense
            </h2>
            <p className="mt-3 text-body">
              Each signal runs inside the banking app with a deterministic fallback.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {CAPABILITIES.map((cap) => {
              const Icon = cap.icon;
              return (
                <div
                  key={cap.title}
                  className="card-lift rounded-card border border-border bg-canvas p-6"
                >
                  <div className="flex items-center justify-between">
                    <Icon className="h-5 w-5 text-accent" strokeWidth={1.5} />
                    <Badge>{cap.chip}</Badge>
                  </div>
                  <h3 className="mt-4 font-display text-lg font-semibold text-heading">
                    {cap.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-body">{cap.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3.9 Bank Console Preview */}
      <section className="section-band border-b border-border bg-canvas">
        <div className="mx-auto grid max-w-content items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="h2-section font-display text-heading">
              Live risk visibility for your fraud team
            </h2>
            <p className="mt-3 text-body">
              Monitor holds, biometric step-ups, and signed risk vectors without storing customer
              messages.
            </p>
            <div className="mt-6">
              <Link
                to="/app/soc"
                className="inline-flex h-[44px] items-center gap-2 rounded-btn bg-primary px-5 text-sm font-medium text-white hover:bg-primary-hover"
              >
                Open the console
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="rounded-card border border-border bg-surface p-5 shadow-card-md lg:col-span-7">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-heading">
                <Activity className="h-4 w-4 text-accent" />
                Live Risk Vector Stream
              </span>
              <Badge tone="simulated">Simulated</Badge>
            </div>
            <div className="mt-3 divide-y divide-border">
              {events.length === 0 ? (
                <p className="py-6 text-center text-xs text-muted">
                  Streaming simulated bank events…
                </p>
              ) : (
                events.map((evt) => (
                  <div
                    key={evt.id}
                    className="flex items-center justify-between gap-3 py-2.5 text-xs"
                  >
                    <div>
                      <p className="font-medium text-heading">{evt.scenario}</p>
                      <p className="font-mono text-[11px] text-muted">
                        {evt.channel} · ₹{evt.amountInr.toLocaleString('en-IN')}
                      </p>
                    </div>
                    <Badge
                      tone={
                        evt.decision === 'hold'
                          ? 'alert'
                          : evt.decision === 'step_up'
                            ? 'simulated'
                            : 'success'
                      }
                    >
                      {evt.decision}
                    </Badge>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 3.10 Integration */}
      <section className="section-band border-b border-border bg-surface">
        <div className="mx-auto max-w-content px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="h2-section font-display text-heading">
              Drop into your payment flow in days
            </h2>
            <p className="mt-3 text-body">
              Native Kotlin and Swift SDKs integrate directly before your UPI or IMPS confirmation
              step.
            </p>
          </div>

          <div className="mt-10 grid gap-8 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-7">
              <Tabs.Root defaultValue="kotlin">
                <Tabs.List className="mb-3 inline-flex rounded-btn border border-border bg-canvas p-1">
                  <Tabs.Trigger
                    value="kotlin"
                    className="rounded-md px-3.5 py-1.5 font-mono text-xs font-medium text-body data-[state=active]:bg-primary data-[state=active]:text-white"
                  >
                    Kotlin (Android)
                  </Tabs.Trigger>
                  <Tabs.Trigger
                    value="swift"
                    className="rounded-md px-3.5 py-1.5 font-mono text-xs font-medium text-body data-[state=active]:bg-primary data-[state=active]:text-white"
                  >
                    Swift (iOS)
                  </Tabs.Trigger>
                </Tabs.List>
                <Tabs.Content value="kotlin">
                  <CodeBlock code={KOTLIN_CODE} language="kotlin" filename="PaymentGuard.kt" />
                </Tabs.Content>
                <Tabs.Content value="swift">
                  <CodeBlock code={SWIFT_CODE} language="swift" filename="PaymentGuard.swift" />
                </Tabs.Content>
              </Tabs.Root>
            </div>

            <div className="space-y-3 lg:col-span-5">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-semibold text-heading">
                  Integration timeline
                </h3>
                <Badge tone="target">Target</Badge>
              </div>
              {TIMELINE.map((step) => (
                <div
                  key={step.week}
                  className="rounded-card border border-border bg-canvas px-4 py-3 shadow-card"
                >
                  <span className="font-mono text-xs font-semibold text-accent">{step.week}</span>
                  <p className="mt-0.5 text-sm font-medium text-heading">{step.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
