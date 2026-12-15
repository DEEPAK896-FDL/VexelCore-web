import { useState } from 'react';
import { CodeBlock } from '../components/ui/CodeBlock';
import { useDocumentMeta } from '../lib/hooks/useDocumentMeta';

const KOTLIN_STEPS = [
  {
    title: '1. Add dependency (pilot access, not publicly published)',
    code: `// settings.gradle.kts — pilot Maven repository credentials issued after NDA
dependencies {
  implementation("io.vexelcore:vexel-guard-android:0.9.0-pilot") // pilot access, not publicly published
}`,
  },
  {
    title: '2. Initialise inside Application.onCreate()',
    code: `VexelCore.init(
  context = applicationContext,
  config = VexelConfig(
    stepUpThreshold = 0.35f,
    holdThreshold = 0.65f,
    mtlsPinSha256 = "sha256/BANK_SOC_PIN_PLACEHOLDER"
  )
)`,
  },
  {
    title: '3. Attach to the payment confirmation flow',
    code: `val evaluation = VexelCore.evaluatePayment(
  amountInr = paymentRequest.amountInr,
  channel = Channel.UPI
)`,
  },
  {
    title: '4. Handle the decision callback',
    code: `when (evaluation.decision) {
  Decision.ALLOW -> proceedToNpciPin()
  Decision.STEP_UP -> promptBiometricStepUp(evaluation.signedVector)
  Decision.HOLD -> pauseTransferAndNotifySoc(evaluation.signedVector)
}`,
  },
];

const SWIFT_STEPS = [
  {
    title: '1. Add dependency (pilot access, not publicly published)',
    code: `// Package.swift — private pilot registry URL issued during onboarding
.package(url: "https://pilot-registry.vexelcore.example/VexelGuard.git", exact: "0.9.0-pilot") // pilot access, not publicly published`,
  },
  {
    title: '2. Initialise inside AppDelegate',
    code: `VexelCore.configure(
  VexelConfig(
    stepUpThreshold: 0.35,
    holdThreshold: 0.65,
    mtlsPinSha256: "sha256/BANK_SOC_PIN_PLACEHOLDER"
  )
)`,
  },
  {
    title: '3. Attach to the payment confirmation flow',
    code: `let evaluation = await VexelCore.evaluatePayment(
  amountInr: paymentRequest.amountInr,
  channel: .upi
)`,
  },
  {
    title: '4. Handle the decision callback',
    code: `switch evaluation.decision {
case .allow: proceedToPinEntry()
case .stepUp: presentBiometricCheck(vector: evaluation.signedVector)
case .hold: pauseTransferAndNotifySoc(vector: evaluation.signedVector)
}`,
  },
];

const CONFIG_JSON = `{
  "sdkVersion": "0.9.0-pilot",
  "thresholds": {
    "stepUpMin": 0.35,
    "holdMin": 0.65
  },
  "weights": {
    "intent": 0.45,
    "accessibilityAbuse": 0.25,
    "callForwarding": 0.15,
    "alertSuppression": 0.15
  },
  "telemetry": {
    "uploadRawText": false,
    "transport": "mTLS",
    "signing": "ECDSA-P256"
  }
}`;

export default function SdkPage() {
  useDocumentMeta({
    title: 'SDK Integration — VexelCore',
    description:
      'Four-step Kotlin and Swift integration guide, policy JSON, data boundaries, and engineering budgets.',
  });

  const [lang, setLang] = useState<'kotlin' | 'swift'>('kotlin');
  const steps = lang === 'kotlin' ? KOTLIN_STEPS : SWIFT_STEPS;

  return (
    <div className="section-band bg-canvas">
      <div className="mx-auto max-w-content px-4 sm:px-6">
        <span className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
          Developer integration
        </span>
        <h1 className="mt-2 font-display text-3xl font-bold text-heading sm:text-4xl">
          Integrate VexelCore in four steps
        </h1>
        <p className="mt-3 max-w-2xl text-body">
          Drop-in mobile SDK for Android (Kotlin) and iOS (Swift). Runs inside your existing app
          sandbox with zero raw text leaving the device.
        </p>

        {/* Language toggle */}
        <div className="mt-8 inline-flex rounded-btn border border-border bg-surface p-1">
          <button
            type="button"
            onClick={() => setLang('kotlin')}
            className={`rounded-md px-4 py-1.5 font-mono text-xs font-semibold ${
              lang === 'kotlin' ? 'bg-primary text-white' : 'text-body hover:text-heading'
            }`}
          >
            Kotlin (Android)
          </button>
          <button
            type="button"
            onClick={() => setLang('swift')}
            className={`rounded-md px-4 py-1.5 font-mono text-xs font-semibold ${
              lang === 'swift' ? 'bg-primary text-white' : 'text-body hover:text-heading'
            }`}
          >
            Swift (iOS)
          </button>
        </div>

        {/* 4 Steps */}
        <div className="mt-6 space-y-6">
          {steps.map((step) => (
            <div key={step.title} className="rounded-card border border-border bg-surface p-5">
              <h2 className="font-display text-base font-semibold text-heading">{step.title}</h2>
              <div className="mt-3">
                <CodeBlock code={step.code} language={lang} />
              </div>
            </div>
          ))}
        </div>

        {/* Policy JSON & Reads/Never Reads */}
        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="font-display text-2xl font-bold text-heading">Policy configuration</h2>
            <p className="mt-2 text-sm text-body">
              Thresholds and weights are signed and cached locally so the SDK works even offline.
            </p>
            <div className="mt-4">
              <CodeBlock code={CONFIG_JSON} language="json" filename="vexel-policy.json" />
            </div>
          </div>

          <div className="lg:col-span-7">
            <h2 className="font-display text-2xl font-bold text-heading">
              What the SDK reads vs. never reads
            </h2>
            <div className="mt-4 overflow-hidden rounded-card border border-border bg-canvas shadow-card">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-surface text-xs uppercase tracking-wider text-heading">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Reads (On-Device Only)</th>
                    <th className="px-4 py-3 font-semibold">Never Reads / Never Uploads</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-body">
                  <tr>
                    <td className="px-4 py-3">Intent risk score from recent coercive SMS</td>
                    <td className="px-4 py-3">Raw SMS body, sender contacts, or OTPs</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3">Enabled AccessibilityService package flags</td>
                    <td className="px-4 py-3">Screen contents of other banking or chat apps</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3">OS call-forwarding &amp; alert-suppression state</td>
                    <td className="px-4 py-3">Call audio, call logs, or customer PII</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Engineering budgets (TARGET) */}
        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <h2 className="font-display text-2xl font-bold text-heading">Engineering budgets</h2>
            <div className="mt-4 overflow-hidden rounded-card border border-border bg-canvas shadow-card">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-surface text-xs uppercase tracking-wider text-heading">
                  <tr>
                    <th className="px-4 py-3">Metric</th>
                    <th className="px-4 py-3">Budget</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  <tr>
                    <td className="px-4 py-3 font-medium text-heading">SDK core footprint</td>
                    <td className="px-4 py-3 font-mono text-heading">&lt;4 MB</td>
                    <td className="px-4 py-3 font-mono text-xs text-accent">TARGET</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium text-heading">On-device inference</td>
                    <td className="px-4 py-3 font-mono text-heading">&lt;50 ms</td>
                    <td className="px-4 py-3 font-mono text-xs text-accent">TARGET</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium text-heading">Integration effort</td>
                    <td className="px-4 py-3 font-mono text-heading">&lt;2 weeks</td>
                    <td className="px-4 py-3 font-mono text-xs text-accent">TARGET</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="lg:col-span-6">
            <h2 className="font-display text-2xl font-bold text-heading">
              2-week integration timeline
            </h2>
            <div className="mt-4 space-y-3 rounded-card border border-border bg-surface p-5">
              {[
                { days: 'Days 1–3', task: 'Pilot Maven/SPM access, init & mTLS pin setup' },
                { days: 'Days 4–7', task: 'Hook evaluatePayment() into UPI / IMPS checkout' },
                { days: 'Days 8–10', task: 'Connect signed risk vectors to bank SOC webhook' },
                { days: 'Days 11–14', task: 'Shadow-mode QA & biometric step-up UX sign-off' },
              ].map((item) => (
                <div
                  key={item.days}
                  className="flex items-center justify-between rounded-btn border border-border bg-canvas px-4 py-2.5 text-sm"
                >
                  <span className="font-mono text-xs font-semibold text-accent">{item.days}</span>
                  <span className="text-heading">{item.task}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
