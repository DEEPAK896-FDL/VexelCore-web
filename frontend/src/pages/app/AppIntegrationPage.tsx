import { useState } from 'react';
import { Check, Copy, KeyRound, Trash2 } from 'lucide-react';
import { CodeBlock } from '../../components/ui/CodeBlock';
import { useDocumentMeta } from '../../lib/hooks/useDocumentMeta';
import { useToastStore } from '../../lib/store/toastStore';

interface SandboxKey {
  id: string;
  masked: string;
  raw: string;
  createdAt: string;
}

export default function AppIntegrationPage() {
  useDocumentMeta({
    title: 'SDK Integration',
    description: 'Generate sandbox keys, edit SDK thresholds, and review your integration checklist.',
  });

  const pushToast = useToastStore((s) => s.pushToast);
  const [keys, setKeys] = useState<SandboxKey[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [stepUp, setStepUp] = useState(0.35);
  const [hold, setHold] = useState(0.65);

  const configJson = JSON.stringify(
    {
      thresholds: { stepUpMin: stepUp, holdMin: hold },
      weights: {
        intent: 0.45,
        accessibilityAbuse: 0.25,
        callForwarding: 0.15,
        alertSuppression: 0.15,
      },
      telemetry: { uploadRawText: false, transport: 'mTLS' },
    },
    null,
    2,
  );

  const generateKey = () => {
    const rand = Math.random().toString(36).slice(2, 10);
    const raw = `vxl_test_${rand}`;
    const masked = `vxl_test_${rand.slice(0, 2)}••••${rand.slice(-2)}`;
    setKeys((prev) => [{ id: rand, masked, raw, createdAt: new Date().toLocaleTimeString() }, ...prev]);
    pushToast({ title: 'Sandbox key generated', tone: 'success' });
  };

  const copyKey = async (k: SandboxKey) => {
    await navigator.clipboard.writeText(k.raw);
    setCopiedId(k.id);
    window.setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="mx-auto max-w-content space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-heading">SDK Integration</h1>
          <p className="text-sm text-body">
            Manage sandbox keys and tune policy thresholds for your mobile app.
          </p>
        </div>
        <button
          type="button"
          onClick={generateKey}
          className="inline-flex h-10 items-center gap-2 rounded-btn bg-primary px-4 text-xs font-medium text-white hover:bg-primary-hover"
        >
          <KeyRound className="h-4 w-4" />
          Generate sandbox key
        </button>
      </div>

      {/* Sandbox keys */}
      <div className="rounded-card border border-border bg-canvas p-5 shadow-card">
        <h2 className="font-display text-base font-semibold text-heading">Sandbox API keys</h2>
        {keys.length === 0 ? (
          <p className="mt-2 text-xs text-muted">
            No active keys. Generate a sandbox key to test SDK initialization.
          </p>
        ) : (
          <div className="mt-3 divide-y divide-border">
            {keys.map((k) => (
              <div key={k.id} className="flex items-center justify-between py-2.5 text-xs">
                <div>
                  <span className="font-mono font-semibold text-heading">{k.masked}</span>
                  <span className="ml-3 text-muted">Created {k.createdAt}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void copyKey(k)}
                    className="inline-flex items-center gap-1 rounded border border-border px-2.5 py-1 text-heading hover:bg-surface"
                  >
                    {copiedId === k.id ? (
                      <Check className="h-3.5 w-3.5 text-success" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    Copy
                  </button>
                  <button
                    type="button"
                    onClick={() => setKeys((prev) => prev.filter((x) => x.id !== k.id))}
                    className="inline-flex items-center gap-1 rounded border border-red-200 px-2.5 py-1 text-alert hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Revoke
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Threshold sliders + Live JSON */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-card border border-border bg-canvas p-5 shadow-card lg:col-span-5">
          <h2 className="font-display text-base font-semibold text-heading">Policy thresholds</h2>
          <div>
            <label htmlFor="int-stepup" className="block font-mono text-xs text-heading">
              Step-up threshold: <strong>{stepUp.toFixed(2)}</strong>
            </label>
            <input
              id="int-stepup"
              type="range"
              min={0.2}
              max={0.55}
              step={0.05}
              value={stepUp}
              onChange={(e) => setStepUp(Number(e.target.value))}
              className="mt-2 w-full accent-accent"
            />
          </div>
          <div>
            <label htmlFor="int-hold" className="block font-mono text-xs text-heading">
              Hold threshold: <strong>{hold.toFixed(2)}</strong>
            </label>
            <input
              id="int-hold"
              type="range"
              min={0.55}
              max={0.85}
              step={0.05}
              value={hold}
              onChange={(e) => setHold(Number(e.target.value))}
              className="mt-2 w-full accent-accent"
            />
          </div>
        </div>

        <div className="lg:col-span-7">
          <CodeBlock code={configJson} language="json" filename="vexel-policy.json" />
        </div>
      </div>
    </div>
  );
}
