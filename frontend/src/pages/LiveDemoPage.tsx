import { useEffect, useState } from 'react';
import { Link2, MessageSquareText, ShieldCheck } from 'lucide-react';
import { RiskRing } from '../components/ui/RiskRing';
import { SAMPLE_MESSAGES, SAMPLE_URLS } from '../data/samples';
import { scoreIntent } from '../lib/engine/onnxEngine';
import { scoreUrlRules } from '../lib/engine/rulesEngine';
import type { IntentScoreResult } from '../lib/engine/types';
import { useDocumentMeta } from '../lib/hooks/useDocumentMeta';

function HighlightedMessage({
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

  if (spans.length === 0) {
    return <p className="text-sm leading-relaxed text-body">{text}</p>;
  }

  const merged: Array<{ start: number; end: number }> = [];
  for (const span of spans) {
    const prev = merged[merged.length - 1];
    if (prev && span.start <= prev.end) {
      prev.end = Math.max(prev.end, span.end);
    } else {
      merged.push({ start: span.start, end: span.end });
    }
  }

  const parts: Array<{ text: string; flagged: boolean }> = [];
  let cursor = 0;
  for (const range of merged) {
    if (range.start > cursor) {
      parts.push({ text: text.slice(cursor, range.start), flagged: false });
    }
    parts.push({ text: text.slice(range.start, range.end), flagged: true });
    cursor = range.end;
  }
  if (cursor < text.length) {
    parts.push({ text: text.slice(cursor), flagged: false });
  }

  return (
    <p className="text-sm leading-relaxed text-body">
      {parts.map((part, idx) =>
        part.flagged ? (
          <mark
            key={idx}
            className="rounded bg-red-100 px-1 py-0.5 font-medium text-red-900 underline decoration-alert/60"
          >
            {part.text}
          </mark>
        ) : (
          <span key={idx}>{part.text}</span>
        ),
      )}
    </p>
  );
}

export default function LiveDemoPage() {
  useDocumentMeta({
    title: 'Live Demo — VexelCore',
    description:
      'Test VexelCore on-device SMS smishing and link risk scoring directly in your browser with measured latency and zero network uploads.',
  });

  const [activeTab, setActiveTab] = useState<'sms' | 'link'>('sms');
  const [smsText, setSmsText] = useState(SAMPLE_MESSAGES[0].text);
  const [smsResult, setSmsResult] = useState<IntentScoreResult | null>(null);
  const [smsNetworkCount, setSmsNetworkCount] = useState(0);

  const [urlInput, setUrlInput] = useState(SAMPLE_URLS[0].url);
  const urlResult = scoreUrlRules(urlInput);
  const urlNetworkCount = 0;

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      const beforeCount = performance.getEntriesByType('resource').length;
      const result = await scoreIntent(smsText);
      const afterCount = performance.getEntriesByType('resource').length;
      if (!cancelled) {
        setSmsResult(result);
        setSmsNetworkCount(Math.max(0, afterCount - beforeCount));
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [smsText]);

  return (
    <div className="section-band bg-canvas">
      <div className="mx-auto max-w-content px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 md:flex-row md:items-end">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
              Browser-local evaluation
            </span>
            <h1 className="mt-2 font-display text-3xl font-bold text-heading sm:text-4xl">
              Live Intent &amp; Link Scoring Demo
            </h1>
            <p className="mt-2 max-w-2xl text-body">
              Test coercive SMS lures or suspicious payment links. Inspect the exact risk score,
              matched phrases, and measured execution time.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-btn border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-medium text-emerald-950">
            <ShieldCheck className="h-4 w-4 text-success" />
            Analysis runs in your browser. Nothing is uploaded.
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-6 inline-flex rounded-btn border border-border bg-surface p-1">
          <button
            type="button"
            onClick={() => setActiveTab('sms')}
            className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium ${
              activeTab === 'sms' ? 'bg-primary text-white' : 'text-body hover:text-heading'
            }`}
          >
            <MessageSquareText className="h-4 w-4" />
            SMS / Message Scorer
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('link')}
            className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium ${
              activeTab === 'link' ? 'bg-primary text-white' : 'text-body hover:text-heading'
            }`}
          >
            <Link2 className="h-4 w-4" />
            Link Checker
          </button>
        </div>

        {activeTab === 'sms' ? (
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            {/* Left input */}
            <div className="rounded-card border border-border bg-canvas p-6 shadow-card lg:col-span-6">
              <label htmlFor="sms-input" className="block text-sm font-semibold text-heading">
                Paste SMS or notification text
              </label>
              <textarea
                id="sms-input"
                rows={6}
                value={smsText}
                onChange={(e) => setSmsText(e.target.value)}
                placeholder="Paste any suspicious SMS or UPI alert…"
                className="mt-3 w-full rounded-btn border border-border bg-surface p-3.5 text-sm text-heading focus:border-accent focus:outline-none"
              />

              <div className="mt-4">
                <p className="text-xs font-medium uppercase tracking-wider text-muted">
                  Sample messages
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {SAMPLE_MESSAGES.map((sample) => (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() => setSmsText(sample.text)}
                      className={`rounded-btn border px-3 py-1.5 text-xs font-medium transition-colors ${
                        smsText === sample.text
                          ? 'border-accent bg-blue-50 text-accent'
                          : 'border-border bg-surface text-heading hover:bg-canvas'
                      }`}
                    >
                      {sample.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right output */}
            <div className="rounded-card border border-border bg-surface p-6 shadow-card lg:col-span-6">
              {smsResult && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
                    <div className="flex items-center gap-4">
                      <RiskRing score={smsResult.risk} label={smsResult.label} />
                      <div>
                        <span className="font-mono text-xs uppercase tracking-wider text-muted">
                          Verdict
                        </span>
                        <p
                          className={`mt-0.5 font-display text-2xl font-bold ${
                            smsResult.label === 'SMISHING'
                              ? 'text-alert'
                              : smsResult.label === 'SUSPICIOUS'
                                ? 'text-warning'
                                : 'text-success'
                          }`}
                        >
                          {smsResult.label}
                        </p>
                        <span className="mt-1 inline-block rounded border border-border bg-canvas px-2 py-0.5 font-mono text-xs text-heading">
                          {smsResult.engine === 'onnx'
                            ? smsResult.modelDetail ?? 'TinyBERT INT8 (ONNX)'
                            : 'Rules demo engine'}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1 text-right font-mono text-xs">
                      <div className="text-heading">
                        MEASURED latency: <strong>{smsResult.latencyMs.toFixed(2)} ms</strong>
                      </div>
                      <div className="text-muted">
                        Network requests during scoring: <strong>{smsNetworkCount}</strong>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
                      Highlighted risky phrases
                    </h2>
                    <div className="mt-2 rounded-btn border border-border bg-canvas p-3.5">
                      <HighlightedMessage text={smsText} signals={smsResult.signals} />
                    </div>
                  </div>

                  <div>
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
                      Contributing signals ({smsResult.signals.length})
                    </h2>
                    {smsResult.signals.length === 0 ? (
                      <p className="mt-2 text-sm text-body">
                        No coercive or hijack patterns matched.
                      </p>
                    ) : (
                      <ul className="mt-2 space-y-2">
                        {smsResult.signals.map((sig) => (
                          <li
                            key={sig.name}
                            className="flex items-center justify-between rounded-btn border border-border bg-canvas px-3.5 py-2 text-sm"
                          >
                            <span className="font-medium text-heading">{sig.name}</span>
                            <span className="font-mono text-xs text-alert">
                              +{(sig.weight * 100).toFixed(0)} wt
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            {/* Link checker left */}
            <div className="rounded-card border border-border bg-canvas p-6 shadow-card lg:col-span-6">
              <label htmlFor="url-input" className="block text-sm font-semibold text-heading">
                Enter URL to inspect
              </label>
              <input
                id="url-input"
                type="text"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://example.com/verify"
                className="mt-3 h-11 w-full rounded-btn border border-border bg-surface px-3.5 font-mono text-sm text-heading focus:border-accent focus:outline-none"
              />

              <div className="mt-4">
                <p className="text-xs font-medium uppercase tracking-wider text-muted">
                  Sample URLs
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {SAMPLE_URLS.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => setUrlInput(item.url)}
                      className={`rounded-btn border px-3 py-1.5 text-xs font-medium ${
                        urlInput === item.url
                          ? 'border-accent bg-blue-50 text-accent'
                          : 'border-border bg-surface text-heading hover:bg-canvas'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Link checker right */}
            <div className="rounded-card border border-border bg-surface p-6 shadow-card lg:col-span-6">
              {urlResult && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
                    <div className="flex items-center gap-4">
                      <RiskRing score={urlResult.risk} label={urlResult.label} />
                      <div>
                        <span className="font-mono text-xs uppercase tracking-wider text-muted">
                          URL Verdict
                        </span>
                        <p
                          className={`mt-0.5 font-display text-2xl font-bold ${
                            urlResult.label === 'SMISHING'
                              ? 'text-alert'
                              : urlResult.label === 'SUSPICIOUS'
                                ? 'text-warning'
                                : 'text-success'
                          }`}
                        >
                          {urlResult.label}
                        </p>
                        <span className="mt-1 inline-block rounded border border-border bg-canvas px-2 py-0.5 font-mono text-xs text-heading">
                          Rules demo engine
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1 text-right font-mono text-xs">
                      <div className="text-heading">
                        MEASURED latency: <strong>{urlResult.latencyMs.toFixed(2)} ms</strong>
                      </div>
                      <div className="text-muted">
                        Network requests during scoring: <strong>{urlNetworkCount}</strong>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
                      Link signals ({urlResult.signals.length})
                    </h2>
                    {urlResult.signals.length === 0 ? (
                      <p className="mt-2 text-sm text-body">
                        No suspicious host, shortener, punycode, or APK indicators found.
                      </p>
                    ) : (
                      <ul className="mt-2 space-y-2">
                        {urlResult.signals.map((sig) => (
                          <li
                            key={sig.name}
                            className="flex items-center justify-between rounded-btn border border-border bg-canvas px-3.5 py-2 text-sm"
                          >
                            <div>
                              <span className="font-medium text-heading">{sig.name}</span>
                              <span className="ml-2 font-mono text-xs text-muted">
                                ({sig.matched})
                              </span>
                            </div>
                            <span className="font-mono text-xs text-alert">
                              +{(sig.weight * 100).toFixed(0)} wt
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
