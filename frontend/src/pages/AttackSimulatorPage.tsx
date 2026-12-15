import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Fingerprint,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  StepForward,
} from 'lucide-react';
import { PhoneFrame } from '../components/phone/PhoneFrame';
import { RiskRing } from '../components/ui/RiskRing';
import { ATTACK_SCENARIOS } from '../data/scenarios';
import { useDocumentMeta } from '../lib/hooks/useDocumentMeta';
import { computeCompositeRisk } from '../lib/risk/composite';

export default function AttackSimulatorPage() {
  useDocumentMeta({
    title: 'Attack Simulator — VexelCore',
    description:
      'Step through four real-world UPI & banking attack scenarios with VexelCore OFF vs ON.',
  });

  const [scenarioId, setScenarioId] = useState(ATTACK_SCENARIOS[0].id);
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [vexelEnabled, setVexelEnabled] = useState(true);

  const scenario = ATTACK_SCENARIOS.find((s) => s.id === scenarioId) ?? ATTACK_SCENARIOS[0];
  const step = scenario.steps[stepIdx];
  const stepKey = `${scenario.id}:${step.id}`;

  const [postureOverride, setPostureOverride] = useState<{
    key: string;
    accessibilityAbuse: boolean;
    callForwarding: boolean;
    alertSuppression: boolean;
    biometricResolved: 'none' | 'approved' | 'cancelled';
  } | null>(null);

  const accessibilityAbuse =
    postureOverride?.key === stepKey
      ? postureOverride.accessibilityAbuse
      : step.accessibilityAbuse;
  const callForwarding =
    postureOverride?.key === stepKey ? postureOverride.callForwarding : step.callForwarding;
  const alertSuppression =
    postureOverride?.key === stepKey ? postureOverride.alertSuppression : step.alertSuppression;
  const biometricResolved =
    postureOverride?.key === stepKey ? postureOverride.biometricResolved : 'none';

  const updatePosture = (
    patch: Partial<{
      accessibilityAbuse: boolean;
      callForwarding: boolean;
      alertSuppression: boolean;
      biometricResolved: 'none' | 'approved' | 'cancelled';
    }>,
  ) => {
    setPostureOverride({
      key: stepKey,
      accessibilityAbuse,
      callForwarding,
      alertSuppression,
      biometricResolved,
      ...patch,
    });
  };

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= scenario.steps.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 2200);
    return () => window.clearInterval(timer);
  }, [isPlaying, scenario.steps.length]);

  const composite = computeCompositeRisk({
    intent: step.intentScore,
    accessibilityAbuse,
    callForwarding,
    alertSuppression,
  });

  const showCircuitBreaker =
    vexelEnabled &&
    (step.screen === 'bank' || step.screen === 'result') &&
    composite.decision !== 'allow' &&
    biometricResolved === 'none';

  const isProtected =
    vexelEnabled &&
    (biometricResolved === 'cancelled' ||
      (composite.decision !== 'allow' && biometricResolved !== 'approved'));

  return (
    <div className="section-band bg-canvas">
      <div className="mx-auto max-w-content px-4 sm:px-6">
        <div className="rounded-btn border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-950">
          Simulated device signals. The Android/iOS SDK is not part of this web prototype.
        </div>

        <div className="mt-6 flex flex-col justify-between gap-4 border-b border-border pb-6 md:flex-row md:items-end">
          <div>
            <h1 className="font-display text-3xl font-bold text-heading sm:text-4xl">
              Attack Simulator
            </h1>
            <p className="mt-2 max-w-2xl text-body">
              Compare how a coerced payment unfolds with VexelCore OFF versus ON.
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-card border border-border bg-surface p-2">
            <span className="pl-2 text-xs font-semibold uppercase tracking-wider text-muted">
              VexelCore SDK
            </span>
            <button
              type="button"
              onClick={() => setVexelEnabled(false)}
              className={`rounded-btn px-3 py-1.5 font-mono text-xs font-semibold ${
                !vexelEnabled ? 'bg-alert text-white' : 'text-body hover:text-heading'
              }`}
            >
              OFF
            </button>
            <button
              type="button"
              onClick={() => setVexelEnabled(true)}
              className={`rounded-btn px-3 py-1.5 font-mono text-xs font-semibold ${
                vexelEnabled ? 'bg-success text-white' : 'text-body hover:text-heading'
              }`}
            >
              ON
            </button>
          </div>
        </div>

        {/* Scenario selector */}
        <div className="mt-6 flex flex-wrap gap-2">
          {ATTACK_SCENARIOS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setScenarioId(item.id);
                setStepIdx(0);
                setIsPlaying(false);
              }}
              className={`rounded-btn border px-3.5 py-2 text-sm font-medium transition-colors ${
                scenarioId === item.id
                  ? 'border-accent bg-blue-50 text-accent'
                  : 'border-border bg-surface text-heading hover:bg-canvas'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Phone column */}
          <div className="lg:col-span-5">
            <div className="relative">
              <PhoneFrame statusLabel={`Step ${stepIdx + 1}/4`}>
                <div className="flex h-[400px] flex-col justify-between p-4">
                  <div className="border-b border-border pb-2.5">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
                      {step.screen === 'sms' && 'Messages'}
                      {step.screen === 'action' && 'Device Activity'}
                      {step.screen === 'bank' && 'Bank UPI App'}
                      {step.screen === 'result' && 'Settlement Status'}
                    </span>
                    <h2 className="font-display text-base font-semibold text-heading">
                      {step.title}
                    </h2>
                  </div>

                  {step.screen === 'sms' && (
                    <div className="rounded-lg border border-border bg-canvas p-3.5 shadow-card">
                      <p className="font-mono text-xs font-semibold text-heading">
                        {step.smsSender}
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-body">{step.smsBody}</p>
                    </div>
                  )}

                  {step.screen === 'action' && (
                    <div className="rounded-lg border border-amber-200 bg-amber-50 p-3.5">
                      <p className="text-xs font-medium text-amber-950">{step.actionPrompt}</p>
                    </div>
                  )}

                  {step.screen === 'bank' && (
                    <div className="space-y-3 rounded-lg border border-border bg-canvas p-3.5 shadow-card">
                      <div className="flex justify-between text-xs">
                        <span className="text-muted">Paying</span>
                        <span className="font-mono text-heading">{step.payeeName}</span>
                      </div>
                      <div className="flex justify-between text-sm font-semibold">
                        <span className="text-muted">Amount</span>
                        <span className="font-mono text-heading">
                          ₹{step.amountInr.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="rounded bg-surface px-2.5 py-2 text-center font-mono text-xs text-accent">
                        {vexelEnabled ? 'VexelCore pre-flight check active' : 'No SDK check active'}
                      </div>
                    </div>
                  )}

                  {step.screen === 'result' && (
                    <div
                      className={`rounded-lg border p-4 text-center ${
                        isProtected
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                          : 'border-red-200 bg-red-50 text-red-950'
                      }`}
                    >
                      {isProtected ? (
                        <>
                          <ShieldCheck className="mx-auto h-8 w-8 text-success" />
                          <p className="mt-2 font-display text-lg font-bold text-heading">
                            Funds protected
                          </p>
                          <p className="mt-1 text-xs text-body">
                            Payment paused before settlement. Signed risk vector sent to bank SOC.
                          </p>
                        </>
                      ) : (
                        <>
                          <AlertTriangle className="mx-auto h-8 w-8 text-alert" />
                          <p className="mt-2 font-display text-lg font-bold text-alert">
                            Rs 48,200 drained (illustrative)
                          </p>
                          <p className="mt-1 text-xs text-body">
                            Coerced transfer completed without on-device interruption.
                          </p>
                        </>
                      )}
                    </div>
                  )}

                  {/* Simulated circuit-breaker modal */}
                  {showCircuitBreaker && (
                    <div
                      className="rounded-lg border-2 border-accent bg-canvas p-3.5 shadow-card"
                      role="dialog"
                      aria-label="Simulated biometric step-up prompt"
                    >
                      <div className="flex items-center gap-2">
                        <Fingerprint className="h-5 w-5 text-accent" />
                        <span className="text-xs font-bold text-heading">
                          SIMULATED Biometric Check
                        </span>
                      </div>
                      <p className="mt-1.5 text-[11px] text-body">
                        High-risk coercion signals detected ({Math.round(composite.score * 100)}
                        /100). Confirm or cancel ₹48,200 transfer.
                      </p>
                      <div className="mt-3 grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => updatePosture({ biometricResolved: 'cancelled' })}
                          className="rounded-btn bg-primary px-2 py-1.5 text-xs font-medium text-white"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => updatePosture({ biometricResolved: 'approved' })}
                          className="rounded-btn border border-border bg-surface px-2 py-1.5 text-xs font-medium text-heading"
                        >
                          Approve
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="rounded border border-border bg-canvas px-3 py-2 font-mono text-[11px] text-muted">
                    Composite risk: {Math.round(composite.score * 100)}/100 (
                    {composite.decision.toUpperCase()})
                  </div>
                </div>
              </PhoneFrame>
            </div>
          </div>

          {/* Right column: timeline + posture signals */}
          <div className="space-y-6 lg:col-span-7">
            {/* Timeline controls */}
            <div className="rounded-card border border-border bg-surface p-6 shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-lg font-semibold text-heading">
                  Scenario timeline
                </h2>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsPlaying((p) => !p)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-btn bg-primary px-3 text-xs font-medium text-white hover:bg-primary-hover"
                  >
                    {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    {isPlaying ? 'Pause' : 'Play'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setStepIdx((prev) => Math.min(scenario.steps.length - 1, prev + 1))
                    }
                    className="inline-flex h-9 items-center gap-1.5 rounded-btn border border-border bg-canvas px-3 text-xs font-medium text-heading hover:bg-surface"
                  >
                    <StepForward className="h-3.5 w-3.5" />
                    Step
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setStepIdx(0);
                    }}
                    className="inline-flex h-9 items-center gap-1.5 rounded-btn border border-border bg-canvas px-3 text-xs font-medium text-heading hover:bg-surface"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset
                  </button>
                </div>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-4">
                {scenario.steps.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setStepIdx(idx);
                    }}
                    className={`rounded-btn border p-3 text-left transition-colors ${
                      idx === stepIdx
                        ? 'border-accent bg-canvas shadow-card'
                        : 'border-border bg-canvas/60 text-muted hover:text-heading'
                    }`}
                  >
                    <span className="font-mono text-[11px] font-semibold text-accent">
                      0{idx + 1}
                    </span>
                    <p className="mt-1 text-xs font-semibold text-heading">{s.title}</p>
                  </button>
                ))}
              </div>

              <p className="mt-4 rounded-btn border border-border bg-canvas p-3.5 text-sm text-body">
                {step.caption}
              </p>
            </div>

            {/* Device posture signals */}
            <div className="rounded-card border border-border bg-canvas p-6 shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-lg font-semibold text-heading">
                    Device posture &amp; composite risk
                  </h2>
                  <p className="mt-1 text-xs text-muted">
                    Toggle simulated OS signals to see how the composite score responds.
                  </p>
                </div>
                <RiskRing
                  score={composite.score}
                  label={composite.decision.toUpperCase()}
                  size={88}
                />
              </div>

              <div className="mt-5 space-y-3">
                {[
                  {
                    label: 'Unknown app has accessibility access',
                    weight: '+25%',
                    checked: accessibilityAbuse,
                    onChange: (val: boolean) => updatePosture({ accessibilityAbuse: val }),
                  },
                  {
                    label: 'Call forwarding is active',
                    weight: '+15%',
                    checked: callForwarding,
                    onChange: (val: boolean) => updatePosture({ callForwarding: val }),
                  },
                  {
                    label: 'Bank alerts are being hidden',
                    weight: '+15%',
                    checked: alertSuppression,
                    onChange: (val: boolean) => updatePosture({ alertSuppression: val }),
                  },
                ].map((toggle) => (
                  <label
                    key={toggle.label}
                    className="flex cursor-pointer items-center justify-between rounded-btn border border-border bg-surface px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={toggle.checked}
                        onChange={(e) => toggle.onChange(e.target.checked)}
                        className="h-4 w-4 rounded border-border text-accent focus:ring-accent"
                      />
                      <span className="text-sm font-medium text-heading">{toggle.label}</span>
                    </div>
                    <span className="font-mono text-xs text-muted">{toggle.weight}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
