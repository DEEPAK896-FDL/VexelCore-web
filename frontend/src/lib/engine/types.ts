export type EngineKind = 'rules' | 'onnx';

export type VerdictLabel = 'BENIGN' | 'SUSPICIOUS' | 'SMISHING';

export interface SignalMatch {
  name: string;
  weight: number;
  span: {
    start: number;
    end: number;
    text: string;
  } | null;
}

export interface IntentScoreResult {
  risk: number;
  label: VerdictLabel;
  signals: SignalMatch[];
  latencyMs: number;
  engine: EngineKind;
  modelDetail?: string;
}

export interface UrlSignal {
  name: string;
  weight: number;
  matched: string;
}

export interface UrlScoreResult {
  risk: number;
  label: VerdictLabel;
  signals: UrlSignal[];
  latencyMs: number;
  engine: 'rules';
}
