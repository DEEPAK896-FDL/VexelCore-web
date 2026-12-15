export interface DeviceSignals {
  intent: number; // 0..1
  accessibilityAbuse: boolean;
  callForwarding: boolean;
  alertSuppression: boolean;
}

export interface RiskThresholds {
  stepUpMin: number; // default 0.35
  holdMin: number; // default 0.65
}

export type RiskDecision = 'allow' | 'step_up' | 'hold';

export interface CompositeRiskResult {
  score: number;
  decision: RiskDecision;
  breakdown: {
    intentContribution: number;
    accessibilityContribution: number;
    callForwardingContribution: number;
    alertSuppressionContribution: number;
  };
}

export const DEFAULT_THRESHOLDS: RiskThresholds = {
  stepUpMin: 0.35,
  holdMin: 0.65,
};

const WEIGHTS = {
  intent: 0.45,
  accessibilityAbuse: 0.25,
  callForwarding: 0.15,
  alertSuppression: 0.15,
} as const;

function clamp01(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

export function decideFromScore(
  score: number,
  thresholds: RiskThresholds = DEFAULT_THRESHOLDS,
): RiskDecision {
  if (score > thresholds.holdMin) return 'hold';
  if (score >= thresholds.stepUpMin) return 'step_up';
  return 'allow';
}

export function computeCompositeRisk(
  signals: DeviceSignals,
  thresholds: RiskThresholds = DEFAULT_THRESHOLDS,
): CompositeRiskResult {
  const normalizedIntent = clamp01(signals.intent);
  const intentContribution = WEIGHTS.intent * normalizedIntent;
  const accessibilityContribution = signals.accessibilityAbuse ? WEIGHTS.accessibilityAbuse : 0;
  const callForwardingContribution = signals.callForwarding ? WEIGHTS.callForwarding : 0;
  const alertSuppressionContribution = signals.alertSuppression ? WEIGHTS.alertSuppression : 0;

  const score = Number(
    clamp01(
      intentContribution +
        accessibilityContribution +
        callForwardingContribution +
        alertSuppressionContribution,
    ).toFixed(4),
  );

  return {
    score,
    decision: decideFromScore(score, thresholds),
    breakdown: {
      intentContribution: Number(intentContribution.toFixed(4)),
      accessibilityContribution,
      callForwardingContribution,
      alertSuppressionContribution,
    },
  };
}
