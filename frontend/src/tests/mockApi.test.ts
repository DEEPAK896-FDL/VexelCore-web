import { describe, expect, it } from 'vitest';
import { MockApi } from '../lib/api/client';

describe('MockApi', () => {
  it('returns health and metrics summary', async () => {
    const api = new MockApi();
    const health = await api.health();
    expect(health.status).toBe('ok');
    expect(health.mode).toBe('mock');

    const summary = await api.getMetricsSummary();
    expect(summary.evaluationsPerMin).toBeGreaterThan(0);
    expect(summary.riskBuckets.length).toBeGreaterThan(0);
  });

  it('scores URL payloads and records pilot requests in localStorage', async () => {
    const api = new MockApi();
    const urlRes = await api.score({ url: 'https://bit.ly/hdfc-kyc-update' });
    expect(urlRes.risk).toBeGreaterThanOrEqual(0.35);

    const pilotRes = await api.submitPilotRequest({
      name: 'Aditi Rao',
      workEmail: 'aditi@bank.example',
      organisation: 'Example Bank',
      role: 'Head of Fraud',
      platform: 'Both',
      mauRange: '5M – 25M',
      message: 'Evaluating pre-transaction UPI coercion checks.',
    });
    expect(pilotRes.status).toBe('recorded_locally');
    expect(pilotRes.message).toBe('Pilot request recorded locally (demo)');
  });
});
