import { useEffect, useMemo, useState } from 'react';
import { Activity, Filter, ShieldAlert, SlidersHorizontal, X } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CodeBlock } from '../components/ui/CodeBlock';
import { vexelApi } from '../lib/api/client';
import type { MetricsSummary, SocEvent } from '../lib/api/types';
import { useDocumentMeta } from '../lib/hooks/useDocumentMeta';
import { decideFromScore, type RiskDecision } from '../lib/risk/composite';

export default function SocConsolePage() {
  useDocumentMeta({
    title: 'SOC Console — VexelCore',
    description:
      'Simulated bank fraud analyst console with live risk vectors, threshold tuning, and telemetry.',
  });

  const [summary, setSummary] = useState<MetricsSummary | null>(null);
  const [events, setEvents] = useState<SocEvent[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<SocEvent | null>(null);
  const [decisionFilter, setDecisionFilter] = useState<'all' | RiskDecision>('all');
  const [channelFilter, setChannelFilter] = useState<'all' | SocEvent['channel']>('all');
  const [holdThreshold, setHoldThreshold] = useState(0.65);
  const [sidebarSection, setSidebarSection] = useState<'stream' | 'analytics'>('stream');

  useEffect(() => {
    void vexelApi.getMetricsSummary().then(setSummary);
    const stopStream = vexelApi.streamEvents((evt) => {
      setEvents((prev) => [evt, ...prev].slice(0, 40));
    });
    return () => stopStream();
  }, []);

  const recomputedEvents = useMemo(
    () =>
      events.map((evt) => ({
        ...evt,
        liveDecision: decideFromScore(evt.compositeScore, {
          stepUpMin: 0.35,
          holdMin: holdThreshold,
        }),
      })),
    [events, holdThreshold],
  );

  const filteredEvents = useMemo(
    () =>
      recomputedEvents.filter((evt) => {
        if (decisionFilter !== 'all' && evt.liveDecision !== decisionFilter) return false;
        if (channelFilter !== 'all' && evt.channel !== channelFilter) return false;
        return true;
      }),
    [recomputedEvents, decisionFilter, channelFilter],
  );

  const dynamicStats = useMemo(() => {
    if (recomputedEvents.length === 0) {
      return {
        holds: summary?.holdsCount ?? 48,
        stepUps: summary?.stepUpsCount ?? 112,
        passThrough: summary?.legitimatePassThroughPct ?? 99.4,
      };
    }
    const baseHolds = summary?.holdsCount ?? 48;
    const baseStepUps = summary?.stepUpsCount ?? 112;
    const holdsDelta = recomputedEvents.filter((e) => e.liveDecision === 'hold').length;
    const stepUpsDelta = recomputedEvents.filter((e) => e.liveDecision === 'step_up').length;
    const thresholdShift = (0.65 - holdThreshold) * 1.4;
    const passThrough = Number(Math.min(99.9, Math.max(96.0, 99.4 - thresholdShift)).toFixed(1));
    return {
      holds: baseHolds + holdsDelta,
      stepUps: baseStepUps + stepUpsDelta,
      passThrough,
    };
  }, [recomputedEvents, summary, holdThreshold]);

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-surface">
      {/* Top app bar */}
      <div className="border-b border-border bg-canvas px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-content flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Activity className="h-5 w-5 text-accent" />
            <div>
              <h1 className="font-display text-lg font-bold text-heading">
                Bank Fraud SOC Console
              </h1>
              <p className="text-xs text-muted">
                Real-time signed risk vectors · Zero raw SMS or screen text
              </p>
            </div>
          </div>
          <span className="rounded border border-amber-200 bg-amber-50 px-2.5 py-0.5 font-mono text-[11px] font-medium text-amber-900">
            Simulated
          </span>
        </div>
      </div>

      <div className="mx-auto grid max-w-content gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
        {/* Left sidebar */}
        <aside className="space-y-4 lg:col-span-3" aria-label="SOC console controls">
          <div className="rounded-card border border-border bg-canvas p-4 shadow-card">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-muted">
              Views
            </p>
            <div className="mt-3 flex flex-col gap-1">
              <button
                type="button"
                onClick={() => setSidebarSection('stream')}
                className={`rounded-btn px-3 py-2 text-left text-sm font-medium ${
                  sidebarSection === 'stream'
                    ? 'bg-surface text-accent'
                    : 'text-body hover:bg-surface hover:text-heading'
                }`}
              >
                Live Event Stream
              </button>
              <button
                type="button"
                onClick={() => setSidebarSection('analytics')}
                className={`rounded-btn px-3 py-2 text-left text-sm font-medium ${
                  sidebarSection === 'analytics'
                    ? 'bg-surface text-accent'
                    : 'text-body hover:bg-surface hover:text-heading'
                }`}
              >
                Distribution &amp; Trends
              </button>
            </div>
          </div>

          <div className="rounded-card border border-border bg-canvas p-4 shadow-card">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-accent" />
              <h2 className="text-sm font-semibold text-heading">Policy threshold</h2>
            </div>
            <p className="mt-1 text-xs text-muted">
              Adjust hold cutoff to preview impact on holds and pass-through.
            </p>
            <label htmlFor="hold-threshold-slider" className="mt-4 block font-mono text-xs text-heading">
              Hold threshold: <strong>{holdThreshold.toFixed(2)}</strong>
            </label>
            <input
              id="hold-threshold-slider"
              type="range"
              min={0.45}
              max={0.85}
              step={0.05}
              value={holdThreshold}
              onChange={(e) => setHoldThreshold(Number(e.target.value))}
              className="mt-2 w-full accent-accent"
            />
            <div className="mt-1 flex justify-between font-mono text-[10px] text-muted">
              <span>0.45 (strict)</span>
              <span>0.85 (permissive)</span>
            </div>
          </div>

          <div className="rounded-card border border-border bg-canvas p-4 shadow-card">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-accent" />
              <h2 className="text-sm font-semibold text-heading">Filters</h2>
            </div>
            <div className="mt-3 space-y-3">
              <div>
                <label htmlFor="decision-filter" className="block text-xs text-muted">
                  Decision
                </label>
                <select
                  id="decision-filter"
                  value={decisionFilter}
                  onChange={(e) => setDecisionFilter(e.target.value as 'all' | RiskDecision)}
                  className="mt-1 h-9 w-full rounded-btn border border-border bg-surface px-2.5 text-xs text-heading"
                >
                  <option value="all">All decisions</option>
                  <option value="hold">Hold</option>
                  <option value="step_up">Step-up</option>
                  <option value="allow">Allow</option>
                </select>
              </div>
              <div>
                <label htmlFor="channel-filter" className="block text-xs text-muted">
                  Channel
                </label>
                <select
                  id="channel-filter"
                  value={channelFilter}
                  onChange={(e) =>
                    setChannelFilter(e.target.value as 'all' | SocEvent['channel'])
                  }
                  className="mt-1 h-9 w-full rounded-btn border border-border bg-surface px-2.5 text-xs text-heading"
                >
                  <option value="all">All channels</option>
                  <option value="UPI">UPI</option>
                  <option value="IMPS">IMPS</option>
                  <option value="NEFT">NEFT</option>
                  <option value="Card-CNP">Card-CNP</option>
                </select>
              </div>
            </div>
          </div>
        </aside>

        {/* Main workspace */}
        <div className="min-w-0 space-y-6 lg:col-span-9">
          {/* KPI cards */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-card border border-border bg-canvas p-4 shadow-card">
              <p className="text-xs font-medium text-muted">Evaluations / min</p>
              <p className="mt-1 font-display text-2xl font-bold text-heading">
                {summary?.evaluationsPerMin.toLocaleString() ?? '1,420'}
              </p>
            </div>
            <div className="rounded-card border border-border bg-canvas p-4 shadow-card">
              <p className="text-xs font-medium text-muted">Active holds</p>
              <p className="mt-1 font-display text-2xl font-bold text-alert">
                {dynamicStats.holds}
              </p>
            </div>
            <div className="rounded-card border border-border bg-canvas p-4 shadow-card">
              <p className="text-xs font-medium text-muted">Biometric step-ups</p>
              <p className="mt-1 font-display text-2xl font-bold text-warning">
                {dynamicStats.stepUps}
              </p>
            </div>
            <div className="rounded-card border border-border bg-canvas p-4 shadow-card">
              <p className="text-xs font-medium text-muted">Legit pass-through</p>
              <p className="mt-1 font-display text-2xl font-bold text-success">
                {dynamicStats.passThrough}%
              </p>
            </div>
          </div>

          {sidebarSection === 'analytics' && summary && (
            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-card border border-border bg-canvas p-5 shadow-card">
                <h2 className="font-display text-base font-semibold text-heading">
                  Risk score distribution
                </h2>
                <div className="mt-4 h-60 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={summary.riskBuckets}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="bucket" tick={{ fontSize: 11, fill: '#475569' }} />
                      <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#1E40AF" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-card border border-border bg-canvas p-5 shadow-card">
                <h2 className="font-display text-base font-semibold text-heading">
                  Hourly evaluation &amp; hold trend
                </h2>
                <div className="mt-4 h-60 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={summary.hourlyTrend}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="hour" tick={{ fontSize: 11, fill: '#475569' }} />
                      <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
                      <Tooltip />
                      <Line
                        type="monotone"
                        dataKey="evaluations"
                        stroke="#1E40AF"
                        strokeWidth={2}
                        dot={false}
                      />
                      <Line
                        type="monotone"
                        dataKey="blocked"
                        stroke="#DC2626"
                        strokeWidth={2}
                        dot={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {/* Live event table */}
          <div className="overflow-hidden rounded-card border border-border bg-canvas shadow-card">
            <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
              <h2 className="font-display text-base font-semibold text-heading">
                Live risk vector stream
              </h2>
              <span className="font-mono text-xs text-muted">
                Click any row to inspect signed JSON
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-xs">
                <thead className="border-b border-border bg-surface uppercase tracking-wider text-muted">
                  <tr>
                    <th className="px-4 py-3">Time</th>
                    <th className="px-4 py-3">Channel</th>
                    <th className="px-4 py-3">Pattern</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Risk</th>
                    <th className="px-4 py-3">Decision</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredEvents.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-sm text-muted">
                        Waiting for incoming simulated telemetry events…
                      </td>
                    </tr>
                  ) : (
                    filteredEvents.map((evt) => (
                      <tr
                        key={evt.id}
                        onClick={() => setSelectedEvent(evt)}
                        className="cursor-pointer transition-colors hover:bg-surface"
                      >
                        <td className="px-4 py-3 font-mono text-muted">
                          {new Date(evt.timestamp).toLocaleTimeString()}
                        </td>
                        <td className="px-4 py-3 font-mono font-medium text-heading">
                          {evt.channel}
                        </td>
                        <td className="px-4 py-3 text-heading">{evt.scenario}</td>
                        <td className="px-4 py-3 font-mono text-heading">
                          ₹{evt.amountInr.toLocaleString('en-IN')}
                        </td>
                        <td className="px-4 py-3 font-mono font-semibold text-heading">
                          {Math.round(evt.compositeScore * 100)}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-block rounded px-2 py-0.5 font-mono text-[11px] font-semibold uppercase ${
                              evt.liveDecision === 'hold'
                                ? 'bg-red-100 text-alert'
                                : evt.liveDecision === 'step_up'
                                  ? 'bg-amber-100 text-amber-900'
                                  : 'bg-emerald-100 text-success'
                            }`}
                          >
                            {evt.liveDecision}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Event detail drawer */}
      {selectedEvent && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-900/30"
          role="dialog"
          aria-label="Event risk vector detail"
        >
          <div className="h-full w-full max-w-lg overflow-y-auto border-l border-border bg-canvas p-6 shadow-xl">
            <div className="flex items-start justify-between border-b border-border pb-4">
              <div>
                <div className="inline-flex items-center gap-1.5 font-mono text-xs text-accent">
                  <ShieldAlert className="h-4 w-4" />
                  {selectedEvent.riskVector.vectorId}
                </div>
                <h2 className="mt-1 font-display text-xl font-bold text-heading">
                  {selectedEvent.scenario}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEvent(null)}
                className="rounded-btn p-1.5 text-muted hover:bg-surface hover:text-heading"
                aria-label="Close detail drawer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-5">
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-btn border border-border bg-surface p-3">
                  <span className="text-muted">Device OS</span>
                  <p className="mt-0.5 font-mono font-semibold text-heading">
                    {selectedEvent.deviceOs}
                  </p>
                </div>
                <div className="rounded-btn border border-border bg-surface p-3">
                  <span className="text-muted">Attestation</span>
                  <p className="mt-0.5 font-mono font-semibold text-heading">
                    {selectedEvent.riskVector.deviceAttestation}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
                  Posture signals
                </h3>
                <ul className="mt-2 space-y-1.5 text-sm">
                  <li className="flex justify-between rounded border border-border px-3 py-2">
                    <span>Intent score</span>
                    <span className="font-mono font-semibold">
                      {selectedEvent.signals.intentScore}
                    </span>
                  </li>
                  <li className="flex justify-between rounded border border-border px-3 py-2">
                    <span>Accessibility abuse</span>
                    <span className="font-mono">
                      {String(selectedEvent.signals.accessibilityAbuse)}
                    </span>
                  </li>
                  <li className="flex justify-between rounded border border-border px-3 py-2">
                    <span>Call forwarding active</span>
                    <span className="font-mono">
                      {String(selectedEvent.signals.callForwarding)}
                    </span>
                  </li>
                  <li className="flex justify-between rounded border border-border px-3 py-2">
                    <span>Alert suppression</span>
                    <span className="font-mono">
                      {String(selectedEvent.signals.alertSuppression)}
                    </span>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">
                  Signed Risk Vector JSON (Zero PII)
                </h3>
                <CodeBlock
                  code={JSON.stringify(selectedEvent.riskVector, null, 2)}
                  language="json"
                  filename="risk-vector.json"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
