import { useState } from 'react';
import { Link, NavLink } from 'react-router';
import { Menu, X } from 'lucide-react';
import { Logo } from './Logo';

const NAV_LINKS = [
  { to: '/live-demo', label: 'Live Demo' },
  { to: '/attack-simulator', label: 'Attack Simulator' },
  { to: '/soc-console', label: 'SOC Console' },
  { to: '/sdk', label: 'SDK' },
  { to: '/trust', label: 'Architecture' },
  { to: '/evidence', label: 'Evidence' },
  { to: '/roi', label: 'ROI' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-canvas/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-content items-center justify-between px-4 sm:px-6">
        <Logo />

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `rounded-btn px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-surface text-accent'
                    : 'text-body hover:bg-surface hover:text-heading'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Link
            to="/pilot"
            className="inline-flex h-[44px] items-center justify-center rounded-btn bg-primary px-4 text-sm font-medium text-white transition-colors hover:bg-primary-hover"
          >
            Request a pilot
          </Link>
        </div>

        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-btn border border-border text-heading lg:hidden"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="border-t border-border bg-canvas px-4 pb-5 pt-3 lg:hidden"
        >
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-btn px-3 py-2.5 text-sm font-medium ${
                    isActive
                      ? 'bg-surface text-accent'
                      : 'text-body hover:bg-surface hover:text-heading'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <Link
              to="/pilot"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex h-[44px] items-center justify-center rounded-btn bg-primary px-4 text-sm font-medium text-white hover:bg-primary-hover"
            >
              Request a pilot
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
