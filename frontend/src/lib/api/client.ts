import { scoreIntent } from '../engine/onnxEngine';
import { scoreUrlRules } from '../engine/rulesEngine';
import { computeCompositeRisk } from '../risk/composite';
import type {
  HealthResponse,
  MetricsSummary,
  PilotRequestInput,
  PilotRequestResponse,
  ScoreRequest,
  ScoreResponse,
  SignedRiskVector,
  SocEvent,
  TelemetryResponse,
  VexelApi,
} from './types';

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SCENARIO_TEMPLATES = [
  { scenario: 'KYC suspension SMS lure', intentRange: [0.72, 0.96], acc: 0.35, cf: 0.15, as: 0.1 },
  { scenario: 'e-Challan .apk sideload', intentRange: [0.68, 0.94], acc: 0.85, cf: 0.1, as: 0.65 },
  { scenario: 'Delivery *21* USSD hijack', intentRange: [0.6, 0.9], acc: 0.15, cf: 0.9, as: 0.3 },
  { scenario: 'Electricity cut-off threat', intentRange: [0.55, 0.85], acc: 0.4, cf: 0.25, as: 0.2 },
  { scenario: 'Legitimate merchant UPI', intentRange: [0.02, 0.18], acc: 0.01, cf: 0.01, as: 0.01 },
  { scenario: 'Routine peer transfer', intentRange: [0.03, 0.22], acc: 0.02, cf: 0.01, as: 0.01 },
] as const;

const CHANNELS: SocEvent['channel'][] = ['UPI', 'IMPS', 'NEFT', 'Card-CNP'];
const OS_LIST: SocEvent['deviceOs'][] = ['Android 14', 'Android 13', 'iOS 17', 'iOS 18'];

export function generateSeededEvent(rng: () => number, index: number): SocEvent {
  const tpl = SCENARIO_TEMPLATES[Math.floor(rng() * SCENARIO_TEMPLATES.length)];
  const intentScore = Number(
    (tpl.intentRange[0] + rng() * (tpl.intentRange[1] - tpl.intentRange[0])).toFixed(3),
  );
  const accessibilityAbuse = rng() < tpl.acc;
  const callForwarding = rng() < tpl.cf;
  const alertSuppression = rng() < tpl.as;
  const composite = computeCompositeRisk({
    intent: intentScore,
    accessibilityAbuse,
    callForwarding,
    alertSuppression,
  });

  const deviceOs = OS_LIST[Math.floor(rng() * OS_LIST.length)];
  const channel = CHANNELS[Math.floor(rng() * CHANNELS.length)];
  const amountInr = Math.round((850 + rng() * 94000) / 50) * 50;
  const vectorId = `vec_${(100000 + index).toString(36)}_${Math.floor(rng() * 9999)
    .toString(16)
    .padStart(4, '0')}`;
  const timestamp = new Date().toISOString();
  const signatureHex = Array.from({ length: 16 }, () =>
    Math.floor(rng() * 256)
      .toString(16)
      .padStart(2, '0'),
  ).join('');

  return {
    id: `evt_${index}_${Math.floor(rng() * 10000)}`,
    timestamp,
    channel,
    scenario: tpl.scenario,
    amountInr,
    compositeScore: composite.score,
    decision: composite.decision,
    deviceOs,
    signals: {
      intentScore,
      accessibilityAbuse,
      callForwarding,
      alertSuppression,
    },
    riskVector: {
      vectorId,
      timestamp,
      deviceAttestation: deviceOs.startsWith('iOS') ? 'AppAttest' : 'HardwareKeystore',
      intentScore,
      accessibilityAbuse,
      callForwardingActive: callForwarding,
      alertSuppressionActive: alertSuppression,
      compositeScore: composite.score,
      decision: composite.decision,
      signatureAlg: 'ECDSA-P256',
      signatureHex,
    },
  };
}

export class MockApi implements VexelApi {
  private rng = mulberry32(20260630);
  private eventCounter = 100;

  async score(payload: ScoreRequest): Promise<ScoreResponse> {
    if (payload.url !== undefined) {
      return scoreUrlRules(payload.url);
    }
    return scoreIntent(payload.text ?? '');
  }

  async sendTelemetry(riskVector: SignedRiskVector): Promise<TelemetryResponse> {
    return {
      accepted: true,
      vectorId: riskVector.vectorId,
      receivedAt: new Date().toISOString(),
    };
  }

  async getMetricsSummary(): Promise<MetricsSummary> {
    return {
      evaluationsPerMin: 1420,
      holdsCount: 48,
      stepUpsCount: 112,
      legitimatePassThroughPct: 99.4,
      riskBuckets: [
        { bucket: '0.00-0.20', count: 1180 },
        { bucket: '0.20-0.35', count: 145 },
        { bucket: '0.35-0.50', count: 64 },
        { bucket: '0.50-0.65', count: 48 },
        { bucket: '0.65-0.80', count: 31 },
        { bucket: '0.80-1.00', count: 17 },
      ],
      hourlyTrend: [
        { hour: '09:00', evaluations: 1120, blocked: 29 },
        { hour: '10:00', evaluations: 1340, blocked: 38 },
        { hour: '11:00', evaluations: 1480, blocked: 44 },
        { hour: '12:00', evaluations: 1390, blocked: 41 },
        { hour: '13:00', evaluations: 1290, blocked: 35 },
        { hour: '14:00', evaluations: 1420, blocked: 48 },
      ],
    };
  }

  streamEvents(onEvent: (event: SocEvent) => void): () => void {
    const timer = window.setInterval(() => {
      this.eventCounter += 1;
      onEvent(generateSeededEvent(this.rng, this.eventCounter));
    }, 1500);

    return () => {
      window.clearInterval(timer);
    };
  }

  async submitPilotRequest(form: PilotRequestInput): Promise<PilotRequestResponse> {
    const record = {
      id: `pilot_${Date.now().toString(36)}`,
      ...form,
      createdAt: new Date().toISOString(),
    };
    const key = 'vexelcore_pilot_requests';
    const existingRaw = localStorage.getItem(key);
    const existing = existingRaw ? (JSON.parse(existingRaw) as unknown[]) : [];
    existing.push(record);
    localStorage.setItem(key, JSON.stringify(existing));

    return {
      id: record.id,
      status: 'recorded_locally',
      message: 'Pilot request recorded locally (demo)',
      createdAt: record.createdAt,
    };
  }

  async health(): Promise<HealthResponse> {
    return {
      status: 'ok',
      mode: 'mock',
      version: '0.1.0-prototype',
    };
  }
}

class LiveApi implements VexelApi {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl.replace(/\/+$/, '');
  }

  private async requestJson<T>(path: string, init?: RequestInit): Promise<T> {
    const res = await fetch(`${this.baseUrl}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers ?? {}),
      },
    });
    if (!res.ok) {
      throw new Error(`API ${path} failed with ${res.status}`);
    }
    return (await res.json()) as T;
  }

  score(payload: ScoreRequest): Promise<ScoreResponse> {
    return this.requestJson<ScoreResponse>('/v1/score', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  sendTelemetry(riskVector: SignedRiskVector): Promise<TelemetryResponse> {
    return this.requestJson<TelemetryResponse>('/v1/telemetry', {
      method: 'POST',
      body: JSON.stringify(riskVector),
    });
  }

  getMetricsSummary(): Promise<MetricsSummary> {
    return this.requestJson<MetricsSummary>('/v1/metrics/summary');
  }

  streamEvents(onEvent: (event: SocEvent) => void): () => void {
    const source = new EventSource(`${this.baseUrl}/v1/events/stream`);
    source.onmessage = (msg) => {
      try {
        const parsed = JSON.parse(msg.data) as SocEvent;
        onEvent(parsed);
      } catch {
        // Ignore malformed SSE frames
      }
    };
    return () => {
      source.close();
    };
  }

  submitPilotRequest(form: PilotRequestInput): Promise<PilotRequestResponse> {
    return this.requestJson<PilotRequestResponse>('/v1/pilot-requests', {
      method: 'POST',
      body: JSON.stringify(form),
    });
  }

  health(): Promise<HealthResponse> {
    return this.requestJson<HealthResponse>('/v1/health');
  }
}

const apiMode = import.meta.env.VITE_API_MODE === 'live' ? 'live' : 'mock';
const apiUrl = (import.meta.env.VITE_API_URL as string | undefined) ?? '';

export const vexelApi: VexelApi =
  apiMode === 'live' && apiUrl ? new LiveApi(apiUrl) : new MockApi();
