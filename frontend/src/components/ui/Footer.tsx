import { Link } from 'react-router';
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
              rogue accessibility apps, and call-forwarding hijacks before funds leave.
            </p>
            <p className="mt-3 font-mono text-xs text-muted">
              Frontend prototype · Raw text never leaves the device
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-heading">Interactive Proof</h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link to="/live-demo" className="text-body hover:text-accent">
                  Live Intent &amp; Link Demo
                </Link>
              </li>
              <li>
                <Link to="/attack-simulator" className="text-body hover:text-accent">
                  Attack Simulator
                </Link>
              </li>
              <li>
                <Link to="/soc-console" className="text-body hover:text-accent">
                  Bank SOC Console
                </Link>
              </li>
              <li>
                <Link to="/roi" className="text-body hover:text-accent">
                  ROI Projection
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-heading">Engineering &amp; Trust</h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link to="/sdk" className="text-body hover:text-accent">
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

        <div className="mt-10 flex flex-col justify-between gap-3 border-t border-border pt-6 text-xs text-muted sm:flex-row">
          <p>© {new Date().getFullYear()} VexelCore. Prototype evaluation build.</p>
          <p>
            Designed to align with RBI digital payment security controls and OWASP MASVS. Not certified.
          </p>
        </div>
      </div>
    </footer>
  );
}
