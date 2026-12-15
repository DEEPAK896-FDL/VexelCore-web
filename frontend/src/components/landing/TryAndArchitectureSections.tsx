import { useState } from 'react';
import { SAMPLE_MESSAGES } from '../../data/samples';
import { scoreIntent } from '../../lib/engine/onnxEngine';
import { scoreIntentRules } from '../../lib/engine/rulesEngine';
import type { IntentScoreResult } from '../../lib/engine/types';
import { EngineBadge } from '../ui/EngineBadge';
import { RiskRing } from '../ui/RiskRing';

const MINI_SAMPLES = SAMPLE_MESSAGES.slice(0, 3);

function HighlightedText({
  text,
  signals,
}: {
  text: string;
  signals: IntentScoreResult['signals'];
}) {
  const spans = signals
    .map((s) => s.span)
    .filter((s): s is NonNullable<typeof s> => s !== null)
    .sort((a, b) => a.start - b.start);

  if (spans.length === 0) return <span>{text}</span>;

  const merged: Array<{ start: number; end: number }> = [];
  for (const sp of spans) {
    const prev = merged[merged.length - 1];
    if (prev && sp.start <= prev.end) {
      prev.end = Math.max(prev.end, sp.end);
    } else {
      merged.push({ start: sp.start, end: sp.end });
    }
  }

  const parts: Array<{ str: string; hit: boolean }> = [];
  let cursor = 0;
  for (const r of merged) {
    if (r.start > cursor) parts.push({ str: text.slice(cursor, r.start), hit: false });
    parts.push({ str: text.slice(r.start, r.end), hit: true });
    cursor = r.end;
  }
  if (cursor < text.length) parts.push({ str: text.slice(cursor), hit: false });

  return (
    <>
      {parts.map((p, i) =>
        p.hit ? (
          <mark
            key={i}
            className="rounded bg-red-100 px-1 py-0.5 font-medium text-red-900"
          >
            {p.str}
          </mark>
        ) : (
          <span key={i}>{p.str}</span>
        ),
      )}
    </>
  );
}

export default function TryAndArchitectureSections() {
  const [text, setText] = useState(MINI_SAMPLES[0].text);
  const [result, setResult] = useState<IntentScoreResult>(() =>
    scoreIntentRules(MINI_SAMPLES[0].text),
  );
  const [networkCount, setNetworkCount] = useState(0);

  const handleScoreChange = async (nextText: string) => {
    setText(nextText);
    const before = performance.getEntriesByType('resource').length;
    const scored = await scoreIntent(nextText);
    const after = performance.getEntriesByType('resource').length;
    setResult(scored);
    setNetworkCount(Math.max(0, after - before));
  };

  return (
    <>
      {/* 3.6 Try it now */}
      <section id="try-it-now" className="section-band border-b border-border bg-canvas">
        <div className="mx-auto max-w-content px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="h2-section font-display text-heading">Try the scanner in your browser</h2>
            <p className="mt-3 text-body">
              Paste any SMS or pick a sample below. Nothing is uploaded.
            </p>
          </div>

          <div className="mt-10 grid gap-8 lg:grid-cols-12">
            <div className="rounded-card border border-border bg-surface p-6 shadow-card lg:col-span-6">
              <label htmlFor="landing-scanner-input" className="block text-sm font-semibold text-heading">
                Message text
              </label>
              <textarea
                id="landing-scanner-input"
                rows={4}
                value={text}
                onChange={(e) => void handleScoreChange(e.target.value)}
                className="mt-2.5 w-full rounded-btn border border-border bg-canvas p-3 text-sm text-heading"
              />
              <div className="mt-4 flex flex-wrap gap-2">
                {MINI_SAMPLES.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => void handleScoreChange(sample.text)}
                    className={`rounded-btn border px-3 py-1.5 text-xs font-medium ${
                      text === sample.text
                        ? 'border-accent bg-blue-50 text-accent'
                        : 'border-border bg-canvas text-heading hover:bg-surface'
                    }`}
                  >
                    {sample.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-card border border-border bg-surface p-6 shadow-card lg:col-span-6">
              {result && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
                    <div className="flex items-center gap-4">
                      <RiskRing score={result.risk} label={result.label} size={96} />
                      <div>
                        <p
                          className={`font-display text-2xl font-bold ${
                            result.label === 'SMISHING'
                              ? 'text-alert'
                              : result.label === 'SUSPICIOUS'
                                ? 'text-warning'
                                : 'text-success'
                          }`}
                        >
                          {result.label}
                        </p>
                        <div className="mt-1">
                          <EngineBadge engine={result.engine} modelDetail={result.modelDetail} />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1 text-right font-mono text-xs">
                      <div className="text-heading">
                        Latency: <strong>{result.latencyMs.toFixed(2)} ms</strong>
                      </div>
                      <div className="text-muted">
                        Network requests: <strong>{networkCount}</strong>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-btn border border-border bg-canvas p-3.5 text-sm leading-relaxed text-body">
                    <HighlightedText text={text} signals={result.signals} />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 3.7 Architecture (Midnight band) */}
      <section className="section-band midnight-dot-grid border-b border-white/10 text-slate-300">
        <div className="mx-auto max-w-content px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="h2-section font-display text-white">
              Three trust boundaries keep raw data local
            </h2>
            <p className="mt-3 text-slate-300">
              Only a signed, zero-PII risk vector crosses from the mobile sandbox to the bank cloud.
            </p>
          </div>

          <div className="mt-10 w-full min-w-0 overflow-x-auto rounded-card border border-white/10 bg-midnight-card p-6">
            <svg
              viewBox="0 0 960 280"
              className="w-full min-w-[700px]"
              role="img"
              aria-label="Animated three-zone trust-boundary diagram"
            >
              {/* Zone 1 */}
              <rect
                x="16"
                y="24"
                width="240"
                height="232"
                rx="12"
                fill="#0B132B"
                stroke="rgba(255,255,255,0.2)"
                strokeWidth="1.5"
                strokeDasharray="6 4"
              />
              <text x="32" y="52" fill="#FFFFFF" fontSize="13" fontWeight="700">
                1. Untrusted Device Signals
              </text>
              <rect x="32" y="74" width="208" height="42" rx="8" fill="#1E293B" stroke="rgba(255,255,255,0.12)" />
              <text x="44" y="100" fill="#CBD5E1" fontSize="12">SMS &amp; Notification Text</text>
              <rect x="32" y="130" width="208" height="42" rx="8" fill="#1E293B" stroke="rgba(255,255,255,0.12)" />
              <text x="44" y="156" fill="#CBD5E1" fontSize="12">AccessibilityService</text>
              <rect x="32" y="186" width="208" height="42" rx="8" fill="#1E293B" stroke="rgba(255,255,255,0.12)" />
              <text x="44" y="212" fill="#CBD5E1" fontSize="12">*21* Call Forwarding</text>

              {/* Arrow 1 -> 2 */}
              <line x1="256" y1="140" x2="322" y2="140" stroke="#60A5FA" strokeWidth="2" />
              <circle r="4" fill="#60A5FA">
                <animateMotion dur="2s" repeatCount="indefinite" path="M256,140 L322,140" />
              </circle>

              {/* Zone 2 */}
              <rect
                x="332"
                y="24"
                width="276"
                height="232"
                rx="12"
                fill="#0B132B"
                stroke="#3B82F6"
                strokeWidth="1.5"
                strokeDasharray="6 4"
              />
              <text x="348" y="52" fill="#FFFFFF" fontSize="13" fontWeight="700">
                2. VexelCore App Sandbox
              </text>
              <rect x="348" y="74" width="244" height="40" rx="8" fill="#1E293B" stroke="rgba(255,255,255,0.12)" />
              <text x="360" y="99" fill="#CBD5E1" fontSize="11" fontFamily="monospace">Kotlin / Swift SDK</text>
              <rect x="348" y="126" width="244" height="40" rx="8" fill="#1E293B" stroke="rgba(255,255,255,0.12)" />
              <text x="360" y="151" fill="#CBD5E1" fontSize="11" fontFamily="monospace">TinyBERT INT8 (TFLite / ONNX)</text>
              <rect x="348" y="178" width="244" height="40" rx="8" fill="#1E293B" stroke="rgba(255,255,255,0.12)" />
              <text x="360" y="203" fill="#CBD5E1" fontSize="11" fontFamily="monospace">Keystore / App Attest</text>
              <text x="348" y="242" fill="#34D399" fontSize="11" fontWeight="600">Raw text never leaves</text>

              {/* Boundary crossing 2 -> 3 */}
              <line x1="608" y1="140" x2="712" y2="140" stroke="#34D399" strokeWidth="2.5" />
              <circle r="4.5" fill="#34D399">
                <animateMotion dur="2.2s" repeatCount="indefinite" path="M608,140 L712,140" />
              </circle>
              <text x="660" y="114" textAnchor="middle" fill="#93C5FD" fontSize="10" fontWeight="700">
                mTLS + certificate pinning
              </text>
              <text x="660" y="164" textAnchor="middle" fill="#CBD5E1" fontSize="10" fontFamily="monospace">
                AES-GCM signed risk vector
              </text>
              <text x="660" y="180" textAnchor="middle" fill="#34D399" fontSize="10" fontWeight="600">
                (zero PII)
              </text>

              {/* Zone 3 */}
              <rect
                x="722"
                y="24"
                width="222"
                height="232"
                rx="12"
                fill="#0B132B"
                stroke="rgba(255,255,255,0.2)"
                strokeWidth="1.5"
                strokeDasharray="6 4"
              />
              <text x="738" y="52" fill="#FFFFFF" fontSize="13" fontWeight="700">
                3. Bank Risk Cloud
              </text>
              <rect x="738" y="74" width="190" height="42" rx="8" fill="#1E293B" stroke="rgba(255,255,255,0.12)" />
              <text x="750" y="100" fill="#CBD5E1" fontSize="11" fontFamily="monospace">FastAPI</text>
              <rect x="738" y="130" width="190" height="42" rx="8" fill="#1E293B" stroke="rgba(255,255,255,0.12)" />
              <text x="750" y="156" fill="#CBD5E1" fontSize="11" fontFamily="monospace">Kafka</text>
              <rect x="738" y="186" width="190" height="42" rx="8" fill="#1E293B" stroke="rgba(255,255,255,0.12)" />
              <text x="750" y="212" fill="#CBD5E1" fontSize="11" fontFamily="monospace">Redis</text>
            </svg>
          </div>
        </div>
      </section>
    </>
  );
}
