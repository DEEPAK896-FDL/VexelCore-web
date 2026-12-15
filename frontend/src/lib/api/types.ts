import type { IntentScoreResult, UrlScoreResult } from '../engine/types';
import type { RiskDecision } from '../risk/composite';

export interface ScoreRequest {
  text?: string;
  url?: string;
}

export type ScoreResponse = IntentScoreResult | UrlScoreResult;

export interface SignedRiskVector {
  vectorId: string;
  timestamp: string;
  deviceAttestation: 'HardwareKeystore' | 'AppAttest';
  intentScore: number;
  accessibilityAbuse: boolean;
  callForwardingActive: boolean;
  alertSuppressionActive: boolean;
  compositeScore: number;
  decision: RiskDecision;
  signatureAlg: 'ECDSA-P256';
  signatureHex: string;
}

export interface TelemetryResponse {
  accepted: boolean;
  vectorId: string;
  receivedAt: string;
}

export interface SocEvent {
  id: string;
  timestamp: string;
  channel: 'UPI' | 'IMPS' | 'NEFT' | 'Card-CNP';
  scenario: string;
  amountInr: number;
  compositeScore: number;
  decision: RiskDecision;
  deviceOs: 'Android 14' | 'Android 13' | 'iOS 17' | 'iOS 18';
  signals: {
    intentScore: number;
    accessibilityAbuse: boolean;
    callForwarding: boolean;
    alertSuppression: boolean;
  };
  riskVector: SignedRiskVector;
}

export interface MetricsSummary {
  evaluationsPerMin: number;
  holdsCount: number;
  stepUpsCount: number;
  legitimatePassThroughPct: number;
  riskBuckets: Array<{ bucket: string; count: number }>;
  hourlyTrend: Array<{ hour: string; evaluations: number; blocked: number }>;
}

export interface PilotRequestInput {
  name: string;
  workEmail: string;
  organisation: string;
  role: string;
  platform: 'Android' | 'iOS' | 'Both';
  mauRange: string;
  message: string;
}

export interface PilotRequestResponse {
  id: string;
  status: 'recorded_locally' | 'submitted';
  message: string;
  createdAt: string;
}

export type UserRole = 'bank_analyst' | 'developer' | 'evaluator';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface SignupInput {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

export interface AuthApi {
  login(input: LoginInput): Promise<AuthUser>;
  signup(input: SignupInput): Promise<AuthUser>;
  logout(): Promise<void>;
  me(): Promise<AuthUser | null>;
}

export interface HealthResponse {
  status: 'ok';
  mode: 'mock' | 'live';
  version: string;
}

export interface VexelApi {
  score(payload: ScoreRequest): Promise<ScoreResponse>;
  sendTelemetry(riskVector: SignedRiskVector): Promise<TelemetryResponse>;
  getMetricsSummary(): Promise<MetricsSummary>;
  streamEvents(onEvent: (event: SocEvent) => void): () => void;
  submitPilotRequest(form: PilotRequestInput): Promise<PilotRequestResponse>;
  health(): Promise<HealthResponse>;
}
