import { describe, expect, it } from 'vitest';
import { SAMPLE_MESSAGES } from '../data/samples';
import { scoreIntentRules, scoreUrlRules } from '../lib/engine/rulesEngine';

describe('scoreIntentRules', () => {
  it('flags coercive KYC, APK, electricity, and *21* USSD samples above 0.35', () => {
    for (const sample of SAMPLE_MESSAGES.filter((s) => s.id !== 'benign')) {
      const res = scoreIntentRules(sample.text);
      expect(res.engine).toBe('rules');
      expect(res.risk).toBeGreaterThanOrEqual(0.35);
      expect(res.signals.length).toBeGreaterThan(0);
      expect(res.latencyMs).toBeGreaterThan(0);
    }
  });

  it('scores genuine bank debit alert as BENIGN below 0.35', () => {
    const benign = SAMPLE_MESSAGES.find((s) => s.id === 'benign');
    expect(benign).toBeDefined();
    const res = scoreIntentRules(benign!.text);
    expect(res.label).toBe('BENIGN');
    expect(res.risk).toBeLessThan(0.35);
  });

  it('returns 0 risk for empty string', () => {
    const res = scoreIntentRules('   ');
    expect(res.risk).toBe(0);
    expect(res.label).toBe('BENIGN');
    expect(res.signals).toHaveLength(0);
  });
});

describe('scoreUrlRules', () => {
  it('flags APK payload with raw IP host as SMISHING', () => {
    const res = scoreUrlRules('http://103.42.88.14/mParivahan_challan.apk');
    expect(res.label).toBe('SMISHING');
    expect(res.risk).toBeGreaterThanOrEqual(0.65);
  });

  it('flags punycode lookalike domain', () => {
    const res = scoreUrlRules('https://xn--sbi-kyc-verify-7k1a.com/login');
    expect(res.risk).toBeGreaterThanOrEqual(0.65);
  });

  it('allows official bank domain', () => {
    const res = scoreUrlRules('https://www.hdfcbank.com/');
    expect(res.label).toBe('BENIGN');
    expect(res.risk).toBe(0);
  });
});
