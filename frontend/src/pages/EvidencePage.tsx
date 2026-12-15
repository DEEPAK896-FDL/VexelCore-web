import { ExternalLink } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { LOSS_CHART_DATA, VERIFIED_EVIDENCE } from '../data/evidence';
import { useDocumentMeta } from '../lib/hooks/useDocumentMeta';

export default function EvidencePage() {
  useDocumentMeta({
    title: 'Verified Evidence — VexelCore',
    description:
      'Publicly reported Indian cyber fraud statistics and regulatory circulars from MHA, NCRP, PIB, and DoT.',
  });

  return (
    <div className="section-band bg-canvas">
      <div className="mx-auto max-w-content px-4 sm:px-6">
        <span className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
          Public data &amp; circulars
        </span>
        <h1 className="mt-2 font-display text-3xl font-bold text-heading sm:text-4xl">
          Verified Fraud Evidence
        </h1>
        <p className="mt-3 max-w-2xl text-body">
          Every statistic below is sourced directly from Parliament replies, Press Information Bureau
          (PIB) releases, and Department of Telecommunications (DoT) circulars.
        </p>

        {/* Chart */}
        <div className="mt-8 rounded-card border border-border bg-surface p-6 shadow-card">
          <h2 className="font-display text-lg font-semibold text-heading">
            Reported cyber fraud losses in India (2023–2025, in ₹ Crore)
          </h2>
          <p className="mt-1 text-xs text-muted">
            Source: Ministry of Home Affairs (MHA) Parliament replies &amp; NCRP
          </p>
          <div className="mt-6 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={LOSS_CHART_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="year" tick={{ fontSize: 12, fill: '#0B132B' }} />
                <YAxis tick={{ fontSize: 12, fill: '#475569' }} />
                <Tooltip
                  formatter={(value: unknown) => [`₹${Number(value).toLocaleString('en-IN')} Cr`, 'Reported losses']}
                />
                <Bar dataKey="lossesCrore" fill="#1E40AF" radius={[6, 6, 0, 0]} maxBarSize={72} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Table */}
        <div className="mt-10 overflow-x-auto rounded-card border border-border bg-canvas shadow-card">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-b border-border bg-surface text-xs uppercase tracking-wider text-heading">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Indicator</th>
                <th className="px-5 py-3.5 font-semibold">Reported Figure</th>
                <th className="px-5 py-3.5 font-semibold">Context</th>
                <th className="px-5 py-3.5 font-semibold">Source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {VERIFIED_EVIDENCE.map((row) => (
                <tr key={row.id}>
                  <td className="px-5 py-4 font-medium text-heading">{row.metric}</td>
                  <td className="px-5 py-4 font-mono font-semibold text-heading">{row.value}</td>
                  <td className="px-5 py-4 text-body">{row.context}</td>
                  <td className="px-5 py-4">
                    <a
                      href={row.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-accent hover:underline"
                    >
                      {row.sourceLabel}
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
