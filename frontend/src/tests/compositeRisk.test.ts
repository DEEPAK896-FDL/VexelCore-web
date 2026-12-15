import { describe, expect, it } from 'vitest';
import { computeCompositeRisk, decideFromScore } from '../lib/risk/composite';

describe('computeCompositeRisk', () => {
  it('computes exact weighted sum of intent and device posture signals', () => {
    const result = computeCompositeRisk({
      intent: 0.8,
      accessibilityAbuse: true,
      callForwarding: false,
      alertSuppression: true,
    });
    // 0.45 * 0.8 + 0.25 + 0 + 0.15 = 0.36 + 0.40 = 0.76
    expect(result.score).toBe(0.76);
    expect(result.decision).toBe('hold');
  });

  it('returns allow below 0.35, step_up between 0.35 and 0.65, and hold above 0.65', () => {
    expect(decideFromScore(0.34)).toBe('allow');
    expect(decideFromScore(0.35)).toBe('step_up');
    expect(decideFromScore(0.65)).toBe('step_up');
    expect(decideFromScore(0.66)).toBe('hold');
  });

  it('respects custom configurable thresholds', () => {
    const result = computeCompositeRisk(
      {
        intent: 0.9,
        accessibilityAbuse: false,
        callForwarding: false,
        alertSuppression: false,
      },
      { stepUpMin: 0.2, holdMin: 0.4 },
    );
    // 0.45 * 0.9 = 0.405 > 0.4 => hold
    expect(result.score).toBe(0.405);
    expect(result.decision).toBe('hold');
  });
});
