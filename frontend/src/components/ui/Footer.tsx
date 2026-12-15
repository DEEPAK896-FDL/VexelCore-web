import { Link } from 'react-router';
import { BRAND } from '../../config/brand';
import { AboutDemoPopover } from './AboutDemoPopover';
import { Logo } from './Logo';

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto max-w-content px-4 py-12 sm:px-6">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <Logo />
            <p className="mt-3 max-w-md text-sm text-body">
              On-device payment security SDK for banks and UPI apps. Spots coercive smishing,
              rogue apps, and call-forwarding hijacks before funds leave.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-heading">Workspace</h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link to="/app/scanner" className="text-body hover:text-accent">
                  Intent Scanner
                </Link>
              </li>
              <li>
                <Link to="/app/simulator" className="text-body hover:text-accent">
                  Attack Simulator
                </Link>
              </li>
              <li>
                <Link to="/app/soc" className="text-body hover:text-accent">
                  Bank Console
                </Link>
              </li>
              <li>
                <Link to="/roi" className="text-body hover:text-accent">
                  ROI Calculator
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-heading">Documentation</h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link to="/docs" className="text-body hover:text-accent">
                  SDK Integration
                </Link>
              </li>
              <li>
                <Link to="/trust" className="text-body hover:text-accent">
                  Trust &amp; Architecture
                </Link>
              </li>
              <li>
                <Link to="/evidence" className="text-body hover:text-accent">
                  Verified Evidence
                </Link>
              </li>
              <li>
                <Link to="/pilot" className="text-body hover:text-accent">
                  Request a Pilot
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-border pt-6 text-xs text-muted sm:flex-row sm:items-center">
          <div className="space-y-1">
            <p>© {new Date().getFullYear()} {BRAND.name}.</p>
            <p>
              Designed to align with RBI digital payment security controls and OWASP MASVS. Not
              certified.
            </p>
          </div>
          <AboutDemoPopover />
        </div>
      </div>
    </footer>
  );
}
