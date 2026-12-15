import { useEffect, useState } from 'react';
import { Download, Link2, MessageSquareText, ShieldCheck } from 'lucide-react';
import { EngineBadge } from '../../components/ui/EngineBadge';
import { RiskRing } from '../../components/ui/RiskRing';
import { SAMPLE_MESSAGES, SAMPLE_URLS } from '../../data/samples';
import { scoreIntent } from '../../lib/engine/onnxEngine';
import { scoreUrlRules } from '../../lib/engine/rulesEngine';
import type { IntentScoreResult, UrlScoreResult } from '../../lib/engine/types';
import { useDocumentMeta } from '../../lib/hooks/useDocumentMeta';

interface ScanHistoryEntry {
  id: string;
  kind: 'sms' | 'link';
  preview: string;
  risk: number;
  label: string;
  latencyMs: number;
}

export default function AppScannerPage() {
  useDocumentMeta({
    title: 'Intent Scanner',
    description: 'Browser-local SMS and link scanner with session scan history and JSON export.',
  });

  const [tab, setTab] = useState<'sms' | 'link'>('sms');
  const [smsText, setSmsText] = useState(SAMPLE_MESSAGES[0].text);
  const [smsResult, setSmsResult] = useState<IntentScoreResult | null>(null);
  const [networkCount, setNetworkCount] = useState(0);
  const [urlInput, setUrlInput] = useState(SAMPLE_URLS[0].url);
  const [history, setHistory] = useState<ScanHistoryEntry[]>([]);

  const urlResult: UrlScoreResult = scoreUrlRules(urlInput);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      const before = performance.getEntriesByType('resource').length;
      const res = await scoreIntent(smsText);
      const after = performance.getEntriesByType('resource').length;
      if (!cancelled) {
        setSmsResult(res);
        setNetworkCount(Math.max(0, after - before));
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [smsText]);

  const recordScan = (kind: 'sms' | 'link', preview: string, risk: number, label: string, latencyMs: number) => {
    setHistory((prev) =>
      [{ id: `${Date.now()}`, kind, preview: preview.slice(0, 64), risk, label, latencyMs }, ...prev].slice(0, 10),
    );
  };

  const handleExportJson = () => {
    const payload = tab === 'sms' ? smsResult : urlResult;
    if (!payload) return;
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vexelcore-scan-${tab}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-content space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-heading">Intent &amp; Link Scanner</h1>
          <p className="text-sm text-body">
            Analysis runs in your browser. Nothing is uploaded.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-btn border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-900">
            <ShieldCheck className="h-4 w-4 text-success" />
            Network requests: {networkCount}
          </span>
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex h-9 items-center gap-1.5 rounded-btn border border-border bg-canvas px-3 text-xs font-medium text-heading hover:bg-surface"
          >
            <Download className="h-3.5 w-3.5" />
            Export result JSON
          </button>
        </div>
      </div>

      <div className="inline-flex rounded-btn border border-border bg-canvas p-1">
        <button
          type="button"
          onClick={() => setTab('sms')}
          className={`inline-flex items-center gap-2 rounded-md px-3.5 py-1.5 text-xs font-medium ${
            tab === 'sms' ? 'bg-primary text-white' : 'text-body hover:text-heading'
          }`}
        >
          <MessageSquareText className="h-3.5 w-3.5" />
          SMS / Message
        </button>
        <button
          type="button"
          onClick={() => setTab('link')}
          className={`inline-flex items-center gap-2 rounded-md px-3.5 py-1.5 text-xs font-medium ${
            tab === 'link' ? 'bg-primary text-white' : 'text-body hover:text-heading'
          }`}
        >
          <Link2 className="h-3.5 w-3.5" />
          Link Checker
        </button>
      </div>

      {tab === 'sms' ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-card border border-border bg-canvas p-5 shadow-card lg:col-span-6">
            <label htmlFor="app-sms-input" className="block text-sm font-semibold text-heading">
              Message text
            </label>
            <textarea
              id="app-sms-input"
              rows={5}
              value={smsText}
              onChange={(e) => setSmsText(e.target.value)}
              className="mt-2.5 w-full rounded-btn border border-border bg-surface p-3 text-sm text-heading"
            />
            <div className="mt-3 flex flex-wrap gap-2">
              {SAMPLE_MESSAGES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setSmsText(s.text);
                    if (smsResult) recordScan('sms', s.text, smsResult.risk, smsResult.label, smsResult.latencyMs);
                  }}
                  className={`rounded-btn border px-2.5 py-1 text-xs font-medium ${
                    smsText === s.text
                      ? 'border-accent bg-blue-50 text-accent'
                      : 'border-border bg-surface text-heading'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
            {smsResult && (
              <button
                type="button"
                onClick={() =>
                  recordScan('sms', smsText, smsResult.risk, smsResult.label, smsResult.latencyMs)
                }
                className="mt-4 inline-flex h-9 items-center rounded-btn bg-primary px-3.5 text-xs font-medium text-white hover:bg-primary-hover"
              >
                Save to session history
              </button>
            )}
          </div>

          <div className="rounded-card border border-border bg-canvas p-5 shadow-card lg:col-span-6">
            {smsResult && (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-border pb-4">
                  <div className="flex items-center gap-4">
                    <RiskRing score={smsResult.risk} label={smsResult.label} size={96} />
                    <div>
                      <p
                        className={`font-display text-2xl font-bold ${
                          smsResult.label === 'SMISHING'
                            ? 'text-alert'
                            : smsResult.label === 'SUSPICIOUS'
                              ? 'text-warning'
                              : 'text-success'
                        }`}
                      >
                        {smsResult.label}
                      </p>
                      <div className="mt-1">
                        <EngineBadge engine={smsResult.engine} modelDetail={smsResult.modelDetail} />
                      </div>
                    </div>
                  </div>
                  <div className="font-mono text-xs text-heading">
                    Latency: <strong>{smsResult.latencyMs.toFixed(2)} ms</strong>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                    Signals ({smsResult.signals.length})
                  </p>
                  <ul className="mt-2 space-y-1.5">
                    {smsResult.signals.map((sig) => (
                      <li
                        key={sig.name}
                        className="flex items-center justify-between rounded border border-border bg-surface px-3 py-2 text-xs"
                      >
                        <span className="font-medium text-heading">{sig.name}</span>
                        <span className="font-mono text-alert">+{(sig.weight * 100).toFixed(0)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-card border border-border bg-canvas p-5 shadow-card lg:col-span-6">
            <label htmlFor="app-url-input" className="block text-sm font-semibold text-heading">
              URL to inspect
            </label>
            <input
              id="app-url-input"
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              className="mt-2.5 h-11 w-full rounded-btn border border-border bg-surface px-3 font-mono text-xs text-heading"
            />
            <div className="mt-3 flex flex-wrap gap-2">
              {SAMPLE_URLS.map((u) => (
                <button
                  key={u.label}
                  type="button"
                  onClick={() => setUrlInput(u.url)}
                  className="rounded-btn border border-border bg-surface px-2.5 py-1 text-xs font-medium text-heading"
                >
                  {u.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() =>
                recordScan('link', urlInput, urlResult.risk, urlResult.label, urlResult.latencyMs)
              }
              className="mt-4 inline-flex h-9 items-center rounded-btn bg-primary px-3.5 text-xs font-medium text-white hover:bg-primary-hover"
            >
              Save to session history
            </button>
          </div>

          <div className="rounded-card border border-border bg-canvas p-5 shadow-card lg:col-span-6">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div className="flex items-center gap-4">
                <RiskRing score={urlResult.risk} label={urlResult.label} size={96} />
                <div>
                  <p className="font-display text-2xl font-bold text-heading">{urlResult.label}</p>
                  <EngineBadge engine="rules" />
                </div>
              </div>
              <div className="font-mono text-xs text-heading">
                Latency: <strong>{urlResult.latencyMs.toFixed(2)} ms</strong>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Session history */}
      <div className="rounded-card border border-border bg-canvas p-5 shadow-card">
        <h2 className="font-display text-base font-semibold text-heading">
          Session scan history (last 10)
        </h2>
        {history.length === 0 ? (
          <p className="mt-2 text-xs text-muted">
            No scans saved yet. Click &ldquo;Save to session history&rdquo; to log a result.
          </p>
        ) : (
          <div className="mt-3 divide-y divide-border">
            {history.map((item) => (
              <div key={item.id} className="flex items-center justify-between py-2 text-xs">
                <span className="truncate font-mono text-heading">{item.preview}</span>
                <span className="ml-4 shrink-0 font-mono text-muted">
                  {item.label} · {Math.round(item.risk * 100)} · {item.latencyMs.toFixed(2)}ms
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
