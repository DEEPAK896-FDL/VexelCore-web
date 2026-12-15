import { Link } from 'react-router';
import { Line, LineChart, ResponsiveContainer } from 'recharts';
import { ArrowRight, CheckCircle2, ShieldAlert, ScanText, Activity } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { useDocumentMeta } from '../../lib/hooks/useDocumentMeta';
import { useAuthStore } from '../../lib/store/authStore';

const SPARK_DATA = [
  { v: 18 },
  { v: 24 },
  { v: 22 },
  { v: 31 },
  { v: 29 },
  { v: 38 },
];

export default function AppOverviewPage() {
  useDocumentMeta({
    title: 'Overview',
    description: 'VexelCore signed-in evaluation overview.',
  });

  const user = useAuthStore((s) => s.user);
  const role = user?.role ?? 'evaluator';

  return (
    <div className="mx-auto max-w-content space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-card border border-border bg-canvas p-6 shadow-card">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-display text-2xl font-bold text-heading">
              Welcome, {user?.name ?? 'Evaluator'}
            </h1>
            <Badge>{role}</Badge>
          </div>
          <p className="mt-1 text-sm text-body">
            Inspect on-device scoring, attack simulations, and bank console telemetry from one
            workspace.
          </p>
        </div>
        <Badge tone="simulated">Simulated</Badge>
      </div>

      {/* 4 KPI cards with sparklines */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Evaluations / min', value: '1,420', color: '#1E40AF' },
          { label: 'Active holds', value: '48', color: '#DC2626' },
          { label: 'Biometric step-ups', value: '112', color: '#D97706' },
          { label: 'Pass-through', value: '99.4%', color: '#059669' },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="flex items-center justify-between rounded-card border border-border bg-canvas p-4 shadow-card"
          >
            <div>
              <p className="text-xs font-medium text-muted">{kpi.label}</p>
              <p className="mt-1 font-display text-2xl font-bold text-heading">{kpi.value}</p>
            </div>
            <div className="h-12 w-20">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={SPARK_DATA}>
                  <Line
                    type="monotone"
                    dataKey="v"
                    stroke={kpi.color}
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        ))}
      </div>

      {/* Role-based section */}
      {role === 'evaluator' && (
        <div className="rounded-card border border-border bg-canvas p-6 shadow-card">
          <h2 className="font-display text-lg font-semibold text-heading">
            3-step guided evaluation tour
          </h2>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {[
              {
                step: '1. Score an SMS',
                desc: 'Test coercive lures in the browser with measured latency.',
                to: '/app/scanner',
              },
              {
                step: '2. Simulate an attack',
                desc: 'Toggle VexelCore OFF vs ON across four fraud scenarios.',
                to: '/app/simulator',
              },
              {
                step: '3. Inspect the bank console',
                desc: 'Review signed zero-PII risk vectors and tune thresholds.',
                to: '/app/soc',
              },
            ].map((item) => (
              <Link
                key={item.step}
                to={item.to}
                className="card-lift rounded-btn border border-border bg-surface p-4"
              >
                <p className="font-display text-sm font-semibold text-heading">{item.step}</p>
                <p className="mt-1 text-xs text-body">{item.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      )}

      {role === 'bank_analyst' && (
        <div className="rounded-card border border-border bg-canvas p-6 shadow-card">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-heading">SOC highlights</h2>
            <Link to="/app/soc" className="text-xs font-medium text-accent hover:underline">
              Open Bank Console →
            </Link>
          </div>
          <p className="mt-2 text-sm text-body">
            Most holds this hour combine coercive KYC lures with active AccessibilityService or
            *21* call-forwarding flags.
          </p>
        </div>
      )}

      {role === 'developer' && (
        <div className="rounded-card border border-border bg-canvas p-6 shadow-card">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-heading">
              Integration checklist
            </h2>
            <Link to="/app/integration" className="text-xs font-medium text-accent hover:underline">
              Open SDK Config →
            </Link>
          </div>
          <ul className="mt-3 space-y-2 text-sm text-body">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-success" />
              Generate a sandbox API key in Integration
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-success" />
              Validate step-up (0.35) and hold (0.65) thresholds
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-success" />
              Hook evaluatePayment() before UPI PIN confirmation
            </li>
          </ul>
        </div>
      )}

      {/* Quick actions */}
      <div className="grid gap-4 md:grid-cols-3">
        <Link
          to="/app/scanner"
          className="card-lift flex items-center justify-between rounded-card border border-border bg-canvas p-5"
        >
          <div className="flex items-center gap-3">
            <ScanText className="h-5 w-5 text-accent" />
            <span className="font-medium text-heading">Intent Scanner</span>
          </div>
          <ArrowRight className="h-4 w-4 text-muted" />
        </Link>
        <Link
          to="/app/simulator"
          className="card-lift flex items-center justify-between rounded-card border border-border bg-canvas p-5"
        >
          <div className="flex items-center gap-3">
            <ShieldAlert className="h-5 w-5 text-accent" />
            <span className="font-medium text-heading">Attack Simulator</span>
          </div>
          <ArrowRight className="h-4 w-4 text-muted" />
        </Link>
        <Link
          to="/app/soc"
          className="card-lift flex items-center justify-between rounded-card border border-border bg-canvas p-5"
        >
          <div className="flex items-center gap-3">
            <Activity className="h-5 w-5 text-accent" />
            <span className="font-medium text-heading">Bank Console</span>
          </div>
          <ArrowRight className="h-4 w-4 text-muted" />
        </Link>
      </div>
    </div>
  );
}
