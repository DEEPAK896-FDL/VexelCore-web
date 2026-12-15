import { useState } from 'react';
import { Link } from 'react-router';
import { useDocumentMeta } from '../lib/hooks/useDocumentMeta';

export default function RoiPage() {
  useDocumentMeta({
    title: 'ROI Projection — VexelCore',
    description:
      'Estimate projected account-takeover loss and incident-handling savings for your bank.',
  });

  const [annualLossesCrore, setAnnualLossesCrore] = useState(25);
  const [incidentsPerYear, setIncidentsPerYear] = useState(4200);
  const [handlingCostInr, setHandlingCostInr] = useState(3500);
  const [reductionPct, setReductionPct] = useState(65);

  const ratio = reductionPct / 100;
  const projectedLossSavingsCrore = annualLossesCrore * ratio;
  const projectedHandlingSavingsCrore =
    (incidentsPerYear * handlingCostInr * ratio) / 10_000_000;
  const totalProjectedSavingsCrore =
    projectedLossSavingsCrore + projectedHandlingSavingsCrore;

  return (
    <div className="section-band bg-canvas">
      <div className="mx-auto max-w-content px-4 sm:px-6">
        <div className="rounded-btn border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-950">
          Projection, not a guarantee. Figures scale linearly from your inputs and selected
          reduction assumption.
        </div>

        <h1 className="mt-6 font-display text-3xl font-bold text-heading sm:text-4xl">
          ROI Projection Calculator
        </h1>
        <p className="mt-2 max-w-2xl text-body">
          Model the financial impact of pausing coerced transfers before settlement.
        </p>

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Inputs */}
          <div className="space-y-5 rounded-card border border-border bg-canvas p-6 shadow-card lg:col-span-6">
            <div>
              <label htmlFor="roi-losses" className="block text-sm font-semibold text-heading">
                Annual account-takeover reimbursement losses (₹ Crore)
              </label>
              <input
                id="roi-losses"
                type="number"
                min={0}
                step={0.5}
                value={annualLossesCrore}
                onChange={(e) => setAnnualLossesCrore(Math.max(0, Number(e.target.value)))}
                className="mt-2 h-11 w-full rounded-btn border border-border bg-surface px-3.5 font-mono text-sm text-heading"
              />
            </div>

            <div>
              <label htmlFor="roi-incidents" className="block text-sm font-semibold text-heading">
                Fraud incidents per year
              </label>
              <input
                id="roi-incidents"
                type="number"
                min={0}
                step={100}
                value={incidentsPerYear}
                onChange={(e) => setIncidentsPerYear(Math.max(0, Number(e.target.value)))}
                className="mt-2 h-11 w-full rounded-btn border border-border bg-surface px-3.5 font-mono text-sm text-heading"
              />
            </div>

            <div>
              <label htmlFor="roi-cost" className="block text-sm font-semibold text-heading">
                Handling cost per incident (₹)
              </label>
              <input
                id="roi-cost"
                type="number"
                min={0}
                step={100}
                value={handlingCostInr}
                onChange={(e) => setHandlingCostInr(Math.max(0, Number(e.target.value)))}
                className="mt-2 h-11 w-full rounded-btn border border-border bg-surface px-3.5 font-mono text-sm text-heading"
              />
            </div>

            <div>
              <label htmlFor="roi-reduction" className="block text-sm font-semibold text-heading">
                Projected reduction: <span className="font-mono text-accent">{reductionPct}%</span>
              </label>
              <input
                id="roi-reduction"
                type="range"
                min={20}
                max={65}
                step={5}
                value={reductionPct}
                onChange={(e) => setReductionPct(Number(e.target.value))}
                className="mt-2 w-full accent-accent"
              />
              <div className="mt-1 flex justify-between font-mono text-[11px] text-muted">
                <span>20% (conservative)</span>
                <span>65% (upper benchmark)</span>
              </div>
            </div>
          </div>

          {/* Outputs */}
          <div className="space-y-5 rounded-card border border-border bg-surface p-6 shadow-card lg:col-span-6">
            <span className="inline-block rounded border border-border bg-canvas px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-accent">
              PROJECTED ANNUAL IMPACT
            </span>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-btn border border-border bg-canvas p-4">
                <p className="text-xs text-muted">Projected loss avoided</p>
                <p className="mt-1 font-display text-2xl font-bold text-heading">
                  ₹{projectedLossSavingsCrore.toFixed(2)} Cr
                </p>
              </div>
              <div className="rounded-btn border border-border bg-canvas p-4">
                <p className="text-xs text-muted">Projected ops handling saved</p>
                <p className="mt-1 font-display text-2xl font-bold text-heading">
                  ₹{projectedHandlingSavingsCrore.toFixed(2)} Cr
                </p>
              </div>
            </div>

            <div className="rounded-btn border border-emerald-200 bg-emerald-50 p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-900">
                Total projected annual savings
              </p>
              <p className="mt-1 font-display text-4xl font-bold text-success">
                ₹{totalProjectedSavingsCrore.toFixed(2)} Cr
              </p>
            </div>

            <div className="rounded-btn border border-border bg-canvas p-4 font-mono text-xs text-body">
              <p className="font-semibold text-heading">Formula</p>
              <p className="mt-1">
                Savings = (AnnualLosses × r) + ((Incidents × HandlingCost × r) / 10,000,000), where
                r = {ratio.toFixed(2)}
              </p>
            </div>

            <Link
              to="/pilot"
              className="inline-flex h-[44px] items-center rounded-btn bg-primary px-5 text-sm font-medium text-white hover:bg-primary-hover"
            >
              Request a pilot with these assumptions
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
