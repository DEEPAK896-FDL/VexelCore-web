import { useState } from 'react';
import { Link } from 'react-router';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Cpu,
  Fingerprint,
  ShieldAlert,
  Smartphone,
} from 'lucide-react';
import { HeroAnimatedPhone } from '../components/phone/HeroAnimatedPhone';
import { CodeBlock } from '../components/ui/CodeBlock';
import { VERIFIED_EVIDENCE } from '../data/evidence';
import { useDocumentMeta } from '../lib/hooks/useDocumentMeta';

const KOTLIN_SNIPPET = `// 1. Initialise once inside Application.onCreate()
VexelCore.init(
  context = applicationContext,
  config = VexelConfig(stepUpThreshold = 0.35f, holdThreshold = 0.65f)
)

// 2. Evaluate right before UPI / IMPS confirmation
val decision = VexelCore.evaluatePayment(amountInr = 48_200, payeeVpa = vpa)
when (decision.action) {
  Action.ALLOW -> submitPayment()
  Action.STEP_UP -> launchBiometricPrompt(decision.riskVector)
  Action.HOLD -> showSafetyHoldAndNotifySoc(decision.riskVector)
}`;

const SWIFT_SNIPPET = `// 1. Initialise once in AppDelegate
VexelCore.configure(
  VexelConfig(stepUpThreshold: 0.35, holdThreshold: 0.65)
)

// 2. Evaluate right before payment confirmation
let decision = await VexelCore.evaluatePayment(amountInr: 48_200, payeeVpa: vpa)
switch decision.action {
case .allow: submitPayment()
case .stepUp: presentBiometricCheck(vector: decision.riskVector)
case .hold: showSafetyHoldAndNotifySoc(vector: decision.riskVector)
}`;

const COMPARISON_ROWS = [
  {
    capability: 'Detects coercive SMS lure before tap',
    vexel: true,
    serverRules: false,
    antivirus: false,
    cloudSms: true,
  },
  {
    capability: 'Keeps raw SMS & screen text on the phone',
    vexel: true,
    serverRules: true,
    antivirus: false,
    cloudSms: false,
  },
  {
    capability: 'Spots AccessibilityService & alert hiding',
    vexel: true,
    serverRules: false,
    antivirus: true,
    cloudSms: false,
  },
  {
    capability: 'Detects *21* call-forwarding posture',
    vexel: true,
    serverRules: false,
    antivirus: false,
    cloudSms: false,
  },
  {
    capability: 'Pauses payment inside bank app with biometric check',
    vexel: true,
    serverRules: true,
    antivirus: false,
    cloudSms: false,
  },
];

const FAQS = [
  {
    q: 'Does VexelCore upload customer SMS messages or screen contents?',
    a: 'No. Intent classification and device-posture checks run inside the mobile app sandbox. Only a signed, anonymized risk vector (scores and boolean flags) is sent to the bank SOC over mTLS.',
  },
  {
    q: 'How does it work if a customer installs a rogue APK outside the Play Store?',
    a: 'Even when an attacker sideloads an e-Challan or utility APK, VexelCore checks whether an unknown package holds AccessibilityService privileges or is suppressing bank notifications at the moment of payment.',
  },
  {
    q: 'Why pause with a biometric check instead of silently blocking every flagged transfer?',
    a: 'False positives hurt legitimate customers. Medium-risk transfers (0.35–0.65) trigger a clear biometric confirmation and cooling-off prompt, while high-risk composite scores (>0.65) trigger a hold and SOC alert.',
  },
  {
    q: 'Can we test the intent scoring engine right now?',
    a: 'Yes. Open the Live Demo to paste any SMS or URL and inspect the deterministic rules engine, latency in milliseconds, and zero network requests directly in your browser.',
  },
];

export default function HomePage() {
  useDocumentMeta({
    title: 'VexelCore — Stop the drain before the money moves',
    description:
      'On-device security SDK for banks and UPI apps. Detects coercive smishing, rogue apps, and USSD call-forwarding hijacks before funds leave.',
  });

  const [snippetTab, setSnippetTab] = useState<'kotlin' | 'swift'>('kotlin');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div>
      {/* Hero */}
      <section className="section-band border-b border-border bg-canvas">
        <div className="mx-auto grid max-w-content items-center gap-12 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-heading">
              <span className="h-2 w-2 rounded-full bg-success" />
              On-device payment security SDK for banks &amp; UPI apps
            </div>
            <h1 className="mt-5 font-display text-4xl font-bold tracking-tight text-heading sm:text-5xl">
              Stop the drain before the money moves.
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-body">
              VexelCore sits inside your mobile banking app. It spots coercive smishing, rogue
              screen-reading apps, and <span className="font-mono text-heading">*21*</span>{' '}
              call-forwarding hijacks on the phone, then pauses the payment with a biometric check
              before funds leave.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded border border-border bg-surface px-2.5 py-1 font-mono text-xs text-heading">
                Zero raw text leaves the phone
              </span>
              <span className="rounded border border-border bg-surface px-2.5 py-1 font-mono text-xs text-heading">
                TARGET &lt;50 ms on-device
              </span>
              <span className="rounded border border-border bg-surface px-2.5 py-1 font-mono text-xs text-heading">
                TARGET &lt;4 MB SDK core
              </span>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/live-demo"
                className="inline-flex h-[44px] items-center gap-2 rounded-btn bg-primary px-5 text-sm font-medium text-white transition-colors hover:bg-primary-hover"
              >
                Try the live demo
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/pilot"
                className="inline-flex h-[44px] items-center gap-2 rounded-btn border border-border bg-canvas px-5 text-sm font-medium text-heading transition-colors hover:bg-surface"
              >
                Request a pilot
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <HeroAnimatedPhone />
          </div>
        </div>
      </section>

      {/* Evidence strip */}
      <section className="border-b border-border bg-surface py-10">
        <div className="mx-auto max-w-content px-4 sm:px-6">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {VERIFIED_EVIDENCE.slice(0, 4).map((item) => (
              <div key={item.id} className="rounded-card border border-border bg-canvas p-5 shadow-card">
                <p className="font-display text-2xl font-bold text-heading">{item.value}</p>
                <p className="mt-1.5 text-sm font-medium text-heading">{item.metric}</p>
                <p className="mt-2 text-xs text-muted">
                  Source:{' '}
                  <a
                    href={item.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-accent underline-offset-2 hover:underline"
                  >
                    {item.sourceLabel}
                  </a>
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* The blind spot */}
      <section className="section-band border-b border-border bg-canvas">
        <div className="mx-auto max-w-content px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl font-bold text-heading">
              The blind spot in existing fraud defenses
            </h2>
            <p className="mt-3 text-body">
              Bank servers see the payment amount and payee, not the coercion happening on the
              customer’s screen seconds earlier.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            <div className="rounded-card border border-border bg-canvas p-6 shadow-card">
              <ShieldAlert className="h-6 w-6 text-accent" />
              <h3 className="mt-4 font-display text-lg font-semibold text-heading">
                1. Authorised-push coercion
              </h3>
              <p className="mt-2 text-sm text-body">
                Urgent KYC, e-challan, or electricity disconnection messages push the customer to
                approve a legitimate-looking UPI transfer themselves.
              </p>
            </div>
            <div className="rounded-card border border-border bg-canvas p-6 shadow-card">
              <Smartphone className="h-6 w-6 text-accent" />
              <h3 className="mt-4 font-display text-lg font-semibold text-heading">
                2. Rogue accessibility &amp; alert hiding
              </h3>
              <p className="mt-2 text-sm text-body">
                Sideloaded APKs abuse <span className="font-mono text-xs text-heading">AccessibilityService</span>{' '}
                to read screens and suppress bank SMS notifications while draining funds.
              </p>
            </div>
            <div className="rounded-card border border-border bg-canvas p-6 shadow-card">
              <Fingerprint className="h-6 w-6 text-accent" />
              <h3 className="mt-4 font-display text-lg font-semibold text-heading">
                3. USSD call-forwarding hijacks
              </h3>
              <p className="mt-2 text-sm text-body">
                Scammers trick victims into dialing <span className="font-mono text-xs text-heading">*21*</span>{' '}
                codes so bank verification calls route straight to the attacker’s phone.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="section-band hairline-grid border-b border-border bg-surface">
        <div className="mx-auto max-w-content px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl font-bold text-heading">How VexelCore works</h2>
            <p className="mt-3 text-body">
              Three lightweight stages inside the bank’s own app sandbox—no cloud SMS forwarding,
              no extra consumer app to install.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            <div className="rounded-card border border-border bg-canvas p-6 shadow-card">
              <span className="font-mono text-xs font-semibold text-accent">STAGE 01</span>
              <h3 className="mt-2 font-display text-xl font-semibold text-heading">
                Spot coercive intent locally
              </h3>
              <p className="mt-2 text-sm text-body">
                Scores suspicious SMS text and links on the handset without uploading user messages.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="rounded border border-border bg-surface px-2 py-0.5 font-mono text-xs text-heading">
                  INT8 TinyBERT
                </span>
                <span className="rounded border border-border bg-surface px-2 py-0.5 font-mono text-xs text-heading">
                  TFLite / ONNX
                </span>
              </div>
            </div>

            <div className="rounded-card border border-border bg-canvas p-6 shadow-card">
              <span className="font-mono text-xs font-semibold text-accent">STAGE 02</span>
              <h3 className="mt-2 font-display text-xl font-semibold text-heading">
                Check device posture
              </h3>
              <p className="mt-2 text-sm text-body">
                Detects active call forwarding, hidden bank alerts, and unknown accessibility services.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="rounded border border-border bg-surface px-2 py-0.5 font-mono text-xs text-heading">
                  AccessibilityService
                </span>
                <span className="rounded border border-border bg-surface px-2 py-0.5 font-mono text-xs text-heading">
                  *21* posture
                </span>
              </div>
            </div>

            <div className="rounded-card border border-border bg-canvas p-6 shadow-card">
              <span className="font-mono text-xs font-semibold text-accent">STAGE 03</span>
              <h3 className="mt-2 font-display text-xl font-semibold text-heading">
                Pause &amp; alert the bank SOC
              </h3>
              <p className="mt-2 text-sm text-body">
                Triggers a biometric step-up or hold before settlement and sends a signed risk vector.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="rounded border border-border bg-surface px-2 py-0.5 font-mono text-xs text-heading">
                  mTLS
                </span>
                <span className="rounded border border-border bg-surface px-2 py-0.5 font-mono text-xs text-heading">
                  Zero PII vector
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Comparison table */}
      <section className="section-band border-b border-border bg-canvas">
        <div className="mx-auto max-w-content px-4 sm:px-6">
          <h2 className="font-display text-3xl font-bold text-heading">Why it’s different</h2>
          <p className="mt-3 max-w-2xl text-body">
            Comparing on-device pre-transaction protection against existing fraud and security layers.
          </p>

          <div className="mt-8 overflow-x-auto rounded-card border border-border bg-canvas shadow-card">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-border bg-surface text-xs uppercase tracking-wider text-heading">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Capability</th>
                  <th className="px-5 py-3.5 font-semibold text-accent">VexelCore SDK</th>
                  <th className="px-5 py-3.5 font-semibold">Server-side fraud rules</th>
                  <th className="px-5 py-3.5 font-semibold">Signature antivirus</th>
                  <th className="px-5 py-3.5 font-semibold">Cloud SMS filters</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.capability}>
                    <td className="px-5 py-3.5 font-medium text-heading">{row.capability}</td>
                    <td className="px-5 py-3.5">
                      {row.vexel ? (
                        <Check className="h-5 w-5 text-success" aria-label="Supported" />
                      ) : (
                        <span className="text-muted" aria-label="Not supported">
                          -
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      {row.serverRules ? (
                        <Check className="h-5 w-5 text-success" aria-label="Supported" />
                      ) : (
                        <span className="text-muted" aria-label="Not supported">
                          -
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      {row.antivirus ? (
                        <Check className="h-5 w-5 text-success" aria-label="Supported" />
                      ) : (
                        <span className="text-muted" aria-label="Not supported">
                          -
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      {row.cloudSms ? (
                        <Check className="h-5 w-5 text-success" aria-label="Supported" />
                      ) : (
                        <span className="text-muted" aria-label="Not supported">
                          -
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-muted">
            Note: Comparison is based on each category’s typical design scope.
          </p>
        </div>
      </section>

      {/* Live demo teaser & Integration snippet */}
      <section className="section-band border-b border-border bg-surface">
        <div className="mx-auto grid max-w-content gap-10 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
              10-second proof
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-heading">
              Test the scoring engine in your browser
            </h2>
            <p className="mt-3 text-body">
              Paste any suspicious SMS or URL. Inspect the exact risk score, matched phrases,
              measured execution time in milliseconds, and zero outbound network requests.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/live-demo"
                className="inline-flex h-[44px] items-center gap-2 rounded-btn bg-primary px-5 text-sm font-medium text-white hover:bg-primary-hover"
              >
                Open Live Demo
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/attack-simulator"
                className="inline-flex h-[44px] items-center gap-2 rounded-btn border border-border bg-canvas px-5 text-sm font-medium text-heading hover:bg-surface"
              >
                Run Attack Simulator
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="mb-3 flex items-center justify-between">
              <div className="inline-flex rounded-btn border border-border bg-canvas p-1">
                <button
                  type="button"
                  onClick={() => setSnippetTab('kotlin')}
                  className={`rounded-md px-3 py-1.5 font-mono text-xs font-medium ${
                    snippetTab === 'kotlin'
                      ? 'bg-primary text-white'
                      : 'text-body hover:text-heading'
                  }`}
                >
                  Kotlin (Android)
                </button>
                <button
                  type="button"
                  onClick={() => setSnippetTab('swift')}
                  className={`rounded-md px-3 py-1.5 font-mono text-xs font-medium ${
                    snippetTab === 'swift'
                      ? 'bg-primary text-white'
                      : 'text-body hover:text-heading'
                  }`}
                >
                  Swift (iOS)
                </button>
              </div>
              <Link to="/sdk" className="text-xs font-medium text-accent hover:underline">
                Full SDK guide →
              </Link>
            </div>
            <CodeBlock
              code={snippetTab === 'kotlin' ? KOTLIN_SNIPPET : SWIFT_SNIPPET}
              language={snippetTab}
              filename={snippetTab === 'kotlin' ? 'PaymentGuard.kt' : 'PaymentGuard.swift'}
            />
          </div>
        </div>
      </section>

      {/* Projected impact */}
      <section className="section-band border-b border-border bg-canvas">
        <div className="mx-auto max-w-content px-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl font-bold text-heading">Projected impact</h2>
              <p className="mt-2 text-body">
                Target operational outcomes modeled for tier-1 retail banking and UPI apps.
              </p>
            </div>
            <Link to="/roi" className="text-sm font-medium text-accent hover:underline">
              Model your bank’s ROI →
            </Link>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {[
              {
                stat: 'Up to 65%',
                label: 'Lower account-takeover reimbursement losses',
                detail: 'By pausing high-risk coerced transfers before settlement.',
              },
              {
                stat: '80%+',
                label: 'Faster fraud containment',
                detail: 'Real-time signed risk vectors reach the SOC before batch reconciliation.',
              },
              {
                stat: '99.4%+',
                label: 'Legitimate payment pass-through',
                detail: 'Two-tier thresholds reserve holds for combined intent + posture anomalies.',
              },
            ].map((tile) => (
              <div key={tile.label} className="rounded-card border border-border bg-surface p-6 shadow-card">
                <span className="inline-block rounded border border-border bg-canvas px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-accent">
                  PROJECTED
                </span>
                <p className="mt-3 font-display text-3xl font-bold text-heading">{tile.stat}</p>
                <p className="mt-1 font-medium text-heading">{tile.label}</p>
                <p className="mt-2 text-sm text-body">{tile.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section-band border-b border-border bg-surface">
        <div className="mx-auto max-w-content px-4 sm:px-6">
          <h2 className="font-display text-3xl font-bold text-heading">
            Frequently asked questions
          </h2>
          <div className="mt-8 divide-y divide-border rounded-card border border-border bg-canvas">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="p-5">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 text-left"
                    aria-expanded={isOpen}
                  >
                    <span className="font-display text-base font-semibold text-heading">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-muted transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && <p className="mt-3 text-sm text-body">{item.a}</p>}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="section-band bg-canvas">
        <div className="mx-auto max-w-content px-4 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-6 rounded-card border border-border bg-surface p-8 shadow-card md:flex-row md:items-center">
            <div>
              <div className="inline-flex items-center gap-2 font-mono text-xs text-accent">
                <Cpu className="h-4 w-4" />
                TARGET &lt;2 weeks SDK integration
              </div>
              <h2 className="mt-2 font-display text-2xl font-bold text-heading sm:text-3xl">
                Ready to evaluate VexelCore on your payment flow?
              </h2>
              <p className="mt-2 max-w-xl text-sm text-body">
                Start with the interactive Attack Simulator or submit a pilot request for sandbox
                SDK credentials.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/pilot"
                className="inline-flex h-[44px] items-center rounded-btn bg-primary px-5 text-sm font-medium text-white hover:bg-primary-hover"
              >
                Request a pilot
              </Link>
              <Link
                to="/soc-console"
                className="inline-flex h-[44px] items-center rounded-btn border border-border bg-canvas px-5 text-sm font-medium text-heading hover:bg-surface"
              >
                Explore SOC Console
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
