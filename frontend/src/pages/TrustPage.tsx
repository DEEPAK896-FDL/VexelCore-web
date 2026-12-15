import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { useDocumentMeta } from '../lib/hooks/useDocumentMeta';

interface BoundaryInfo {
  id: 'untrusted' | 'sandbox' | 'cloud';
  title: string;
  description: string;
  tech: string[];
}

const BOUNDARIES: Record<BoundaryInfo['id'], BoundaryInfo> = {
  untrusted: {
    id: 'untrusted',
    title: '1. Untrusted Device & OS Signals',
    description:
      'Incoming SMS text, URLs, AccessibilityService state, call-forwarding flags, and notification suppression signals are treated as untrusted inputs.',
    tech: ['SMS / Notification Signals', 'AccessibilityService', '*21* Call Forwarding'],
  },
  sandbox: {
    id: 'sandbox',
    title: '2. VexelCore App Sandbox',
    description:
      'Isolated inside the bank’s own mobile app. Runs quantized intent scoring and hardware-backed key signing without ever persisting or uploading raw messages.',
    tech: ['Kotlin/Swift', 'TinyBERT INT8', 'TFLite/ONNX', 'Android Keystore/App Attest'],
  },
  cloud: {
    id: 'cloud',
    title: '3. Bank Risk & SOC Cloud',
    description:
      'Receives only the signed, anonymized risk vector over pinned mTLS for real-time SOC visibility, hold correlation, and policy tuning.',
    tech: ['FastAPI', 'Kafka', 'Redis'],
  },
};

export default function TrustPage() {
  useDocumentMeta({
    title: 'Trust & Architecture — VexelCore',
    description:
      'Three-boundary zero-PII architecture, mTLS certificate pinning, threat model, and security controls.',
  });

  const [activeBoundary, setActiveBoundary] = useState<BoundaryInfo['id']>('sandbox');
  const currentInfo = BOUNDARIES[activeBoundary];

  return (
    <div className="section-band bg-canvas">
      <div className="mx-auto max-w-content px-4 sm:px-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-6">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
              Security architecture
            </span>
            <h1 className="mt-2 font-display text-3xl font-bold text-heading sm:text-4xl">
              Trust Boundaries &amp; Data Flow
            </h1>
            <p className="mt-2 max-w-2xl text-body">
              Hover or focus any trust boundary below to inspect what runs inside it and what crosses
              the network.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-btn border border-border bg-surface px-3.5 py-2 text-xs font-medium text-heading">
            <ShieldCheck className="h-4 w-4 text-accent" />
            Designed to align with RBI digital payment security controls and OWASP MASVS. Not certified.
          </div>
        </div>

        {/* Interactive SVG Architecture Diagram */}
        <div className="mt-8 w-full min-w-0 rounded-card border border-border bg-surface p-6 shadow-card">
          <div className="w-full min-w-0 overflow-x-auto">
            <svg
              viewBox="0 0 960 300"
              className="w-full min-w-[720px]"
              role="img"
              aria-label="VexelCore three-boundary security architecture diagram"
            >
              {/* Boundary 1 */}
              <g
                tabIndex={0}
                role="button"
                aria-label="Untrusted device and OS signals boundary"
                onMouseEnter={() => setActiveBoundary('untrusted')}
                onFocus={() => setActiveBoundary('untrusted')}
                onClick={() => setActiveBoundary('untrusted')}
                className="cursor-pointer focus:outline-none"
              >
                <rect
                  x="16"
                  y="24"
                  width="240"
                  height="252"
                  rx="12"
                  fill={activeBoundary === 'untrusted' ? '#EFF6FF' : '#FFFFFF'}
                  stroke={activeBoundary === 'untrusted' ? '#1E40AF' : '#94A3B8'}
                  strokeWidth="2"
                  strokeDasharray="6 4"
                />
                <text x="32" y="52" fill="#0B132B" fontSize="13" fontWeight="700">
                  1. Untrusted Device &amp; OS
                </text>
                <rect x="32" y="76" width="208" height="44" rx="8" fill="#F8FAFC" stroke="#CBD5E1" />
                <text x="44" y="102" fill="#475569" fontSize="12">
                  SMS &amp; Notification Lures
                </text>
                <rect x="32" y="136" width="208" height="44" rx="8" fill="#F8FAFC" stroke="#CBD5E1" />
                <text x="44" y="162" fill="#475569" fontSize="12">
                  AccessibilityService State
                </text>
                <rect x="32" y="196" width="208" height="44" rx="8" fill="#F8FAFC" stroke="#CBD5E1" />
                <text x="44" y="222" fill="#475569" fontSize="12">
                  *21* Call Forwarding Posture
                </text>
              </g>

              {/* Arrow 1 -> 2 */}
              <line x1="256" y1="150" x2="320" y2="150" stroke="#1E40AF" strokeWidth="2" />
              <polygon points="320,145 330,150 320,155" fill="#1E40AF" />

              {/* Boundary 2 */}
              <g
                tabIndex={0}
                role="button"
                aria-label="VexelCore app sandbox boundary"
                onMouseEnter={() => setActiveBoundary('sandbox')}
                onFocus={() => setActiveBoundary('sandbox')}
                onClick={() => setActiveBoundary('sandbox')}
                className="cursor-pointer focus:outline-none"
              >
                <rect
                  x="332"
                  y="24"
                  width="284"
                  height="252"
                  rx="12"
                  fill={activeBoundary === 'sandbox' ? '#EFF6FF' : '#FFFFFF'}
                  stroke={activeBoundary === 'sandbox' ? '#1E40AF' : '#94A3B8'}
                  strokeWidth="2"
                  strokeDasharray="6 4"
                />
                <text x="348" y="52" fill="#0B132B" fontSize="13" fontWeight="700">
                  2. VexelCore App Sandbox
                </text>
                <rect x="348" y="74" width="252" height="42" rx="8" fill="#F8FAFC" stroke="#CBD5E1" />
                <text x="360" y="99" fill="#0B132B" fontSize="11" fontFamily="monospace">
                  Kotlin/Swift SDK Core
                </text>
                <rect x="348" y="128" width="252" height="42" rx="8" fill="#F8FAFC" stroke="#CBD5E1" />
                <text x="360" y="153" fill="#0B132B" fontSize="11" fontFamily="monospace">
                  TinyBERT INT8 (TFLite/ONNX)
                </text>
                <rect x="348" y="182" width="252" height="42" rx="8" fill="#F8FAFC" stroke="#CBD5E1" />
                <text x="360" y="207" fill="#0B132B" fontSize="11" fontFamily="monospace">
                  Android Keystore / App Attest
                </text>
                <text x="348" y="256" fill="#059669" fontSize="11" fontWeight="600">
                  Raw text discarded in memory
                </text>
              </g>

              {/* Boundary Crossing 2 -> 3 */}
              <line x1="616" y1="150" x2="704" y2="150" stroke="#1E40AF" strokeWidth="2.5" />
              <polygon points="704,145 714,150 704,155" fill="#1E40AF" />
              <text x="664" y="122" textAnchor="middle" fill="#1E40AF" fontSize="10" fontWeight="700">
                mTLS + cert pinning
              </text>
              <text x="664" y="175" textAnchor="middle" fill="#0B132B" fontSize="10" fontFamily="monospace">
                AES-GCM signed risk vector
              </text>
              <text x="664" y="190" textAnchor="middle" fill="#059669" fontSize="10" fontWeight="600">
                (zero PII)
              </text>

              {/* Boundary 3 */}
              <g
                tabIndex={0}
                role="button"
                aria-label="Bank risk and SOC cloud boundary"
                onMouseEnter={() => setActiveBoundary('cloud')}
                onFocus={() => setActiveBoundary('cloud')}
                onClick={() => setActiveBoundary('cloud')}
                className="cursor-pointer focus:outline-none"
              >
                <rect
                  x="716"
                  y="24"
                  width="228"
                  height="252"
                  rx="12"
                  fill={activeBoundary === 'cloud' ? '#EFF6FF' : '#FFFFFF'}
                  stroke={activeBoundary === 'cloud' ? '#1E40AF' : '#94A3B8'}
                  strokeWidth="2"
                  strokeDasharray="6 4"
                />
                <text x="732" y="52" fill="#0B132B" fontSize="13" fontWeight="700">
                  3. Bank Risk &amp; SOC Cloud
                </text>
                <rect x="732" y="76" width="196" height="44" rx="8" fill="#F8FAFC" stroke="#CBD5E1" />
                <text x="744" y="102" fill="#0B132B" fontSize="11" fontFamily="monospace">
                  FastAPI Ingestion
                </text>
                <rect x="732" y="136" width="196" height="44" rx="8" fill="#F8FAFC" stroke="#CBD5E1" />
                <text x="744" y="162" fill="#0B132B" fontSize="11" fontFamily="monospace">
                  Kafka Event Stream
                </text>
                <rect x="732" y="196" width="196" height="44" rx="8" fill="#F8FAFC" stroke="#CBD5E1" />
                <text x="744" y="222" fill="#0B132B" fontSize="11" fontFamily="monospace">
                  Redis Velocity State
                </text>
              </g>
            </svg>
          </div>

          <div className="mt-5 rounded-btn border border-border bg-canvas p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-base font-semibold text-heading">
                {currentInfo.title}
              </h2>
              <div className="flex flex-wrap gap-2">
                {currentInfo.tech.map((t) => (
                  <span
                    key={t}
                    className="rounded border border-border bg-surface px-2 py-0.5 font-mono text-xs text-heading"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
            <p className="mt-2 text-sm text-body">{currentInfo.description}</p>
          </div>
        </div>

        {/* Data-flow & Threat model tables */}
        <div className="mt-12 grid gap-8 lg:grid-cols-2">
          <div className="min-w-0">
            <h2 className="font-display text-2xl font-bold text-heading">Data-flow boundary</h2>
            <div className="mt-4 overflow-x-auto rounded-card border border-border bg-canvas shadow-card">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-surface text-xs uppercase tracking-wider text-heading">
                  <tr>
                    <th className="px-4 py-3">Leaves the device</th>
                    <th className="px-4 py-3">Never leaves the device</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-body">
                  <tr>
                    <td className="px-4 py-3">Numeric intent &amp; composite risk scores</td>
                    <td className="px-4 py-3">SMS message text or sender phone numbers</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3">Boolean posture flags (e.g., forwarding active)</td>
                    <td className="px-4 py-3">URLs visited or screen text from other apps</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3">Hardware-attested ECDSA-P256 vector ID</td>
                    <td className="px-4 py-3">Customer name, account number, or VPA</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="min-w-0">
            <h2 className="font-display text-2xl font-bold text-heading">Threat model</h2>
            <div className="mt-4 overflow-x-auto rounded-card border border-border bg-canvas shadow-card">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-surface text-xs uppercase tracking-wider text-heading">
                  <tr>
                    <th className="px-4 py-3">Attack</th>
                    <th className="px-4 py-3">Detection</th>
                    <th className="px-4 py-3">Response</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-body">
                  <tr>
                    <td className="px-4 py-3 font-medium text-heading">KYC / Challan smishing</td>
                    <td className="px-4 py-3">On-device TinyBERT INT8</td>
                    <td className="px-4 py-3">Biometric step-up</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium text-heading">Rogue APK overlay</td>
                    <td className="px-4 py-3">AccessibilityService audit</td>
                    <td className="px-4 py-3">Hold &amp; SOC alert</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium text-heading">*21* call hijack</td>
                    <td className="px-4 py-3">Telecom forwarding flag</td>
                    <td className="px-4 py-3">Hold &amp; SOC alert</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Security controls list */}
        <div className="mt-12 rounded-card border border-border bg-surface p-6">
          <h2 className="font-display text-xl font-bold text-heading">Key security controls</h2>
          <ul className="mt-4 grid gap-3 text-sm text-body sm:grid-cols-2">
            <li>• Mutual TLS (mTLS) with pinned SPKI leaf/intermediate certificates</li>
            <li>• AES-GCM encrypted &amp; ECDSA-P256 signed telemetry payloads</li>
            <li>• Hardware-backed attestation via Android Keystore &amp; Apple App Attest</li>
            <li>• Zero third-party analytics or remote model downloads at runtime</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
