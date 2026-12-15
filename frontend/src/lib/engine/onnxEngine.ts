import { scoreIntentRules } from './rulesEngine';
import type { IntentScoreResult } from './types';

type TextClassificationOutput = Array<{ label: string; score: number }>;
type TextClassifier = (input: string) => Promise<TextClassificationOutput>;

let cachedClassifier: TextClassifier | null = null;
let modelAvailabilityChecked = false;
let modelAvailable = false;

async function checkLocalModelAvailable(): Promise<boolean> {
  if (modelAvailabilityChecked) return modelAvailable;
  modelAvailabilityChecked = true;
  try {
    const response = await fetch('/models/vexelcore-intent/config.json', {
      method: 'HEAD',
      cache: 'no-store',
    });
    const contentType = response.headers.get('content-type') ?? '';
    modelAvailable = response.ok && contentType.includes('application/json');
  } catch {
    modelAvailable = false;
  }
  return modelAvailable;
}

async function getOnnxClassifier(): Promise<TextClassifier | null> {
  if (cachedClassifier) return cachedClassifier;

  const exists = await checkLocalModelAvailable();
  if (!exists) return null;

  try {
    const { env, pipeline } = await import('@huggingface/transformers');
    env.allowRemoteModels = false;
    env.allowLocalModels = true;
    env.localModelPath = '/models/';
    if (env.backends?.onnx?.wasm) {
      env.backends.onnx.wasm.wasmPaths = '/wasm/';
    }

    const pipe = await pipeline('text-classification', 'vexelcore-intent', {
      dtype: 'q8',
    });

    cachedClassifier = async (input: string) => {
      const result = await pipe(input);
      return result as TextClassificationOutput;
    };
    return cachedClassifier;
  } catch {
    return null;
  }
}

/**
 * Scores message intent using the local ONNX TinyBERT INT8 model if present
 * in /models/vexelcore-intent/, otherwise falls back cleanly to rulesEngine.
 * Never makes third-party network requests.
 */
export async function scoreIntent(text: string): Promise<IntentScoreResult> {
  const rulesBaseline = scoreIntentRules(text);
  const classifier = await getOnnxClassifier();

  if (!classifier || !text.trim()) {
    return rulesBaseline;
  }

  const start = performance.now();
  try {
    const outputs = await classifier(text);
    const smishingEntry = outputs.find((item) => item.label.toUpperCase().includes('SMISHING'));
    const risk = smishingEntry ? Number(smishingEntry.score.toFixed(4)) : rulesBaseline.risk;
    const latencyMs = Math.max(0.1, Number((performance.now() - start).toFixed(2)));
    const label = risk >= 0.65 ? 'SMISHING' : risk >= 0.35 ? 'SUSPICIOUS' : 'BENIGN';

    return {
      risk,
      label,
      signals: rulesBaseline.signals,
      latencyMs,
      engine: 'onnx',
      modelDetail: 'TinyBERT INT8 (ONNX)',
    };
  } catch {
    return rulesBaseline;
  }
}
