import { useState } from 'react';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { ChevronDown, LogOut, Menu, Settings, User, X } from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router';
import { BRAND } from '../../config/brand';
import { useAuthStore } from '../../lib/store/authStore';
import { Logo } from './Logo';

const PUBLIC_NAV = [
  { to: '/docs', label: 'Docs' },
  { to: '/trust', label: 'Trust' },
  { to: '/evidence', label: 'Evidence' },
  { to: '/roi', label: 'ROI' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const handleSignOut = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-canvas/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-content items-center justify-between px-4 sm:px-6">
        <Logo />

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary navigation">
          {PUBLIC_NAV.map((item) => (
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

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <Link
                to="/app"
                className="inline-flex h-[40px] items-center rounded-btn border border-border bg-surface px-3.5 text-sm font-medium text-heading hover:bg-canvas"
              >
                Workspace
              </Link>
              <DropdownMenu.Root>
                <DropdownMenu.Trigger asChild>
                  <button
                    type="button"
                    className="inline-flex h-[40px] items-center gap-2 rounded-btn border border-border bg-canvas px-3 text-sm font-medium text-heading hover:bg-surface"
                  >
                    <User className="h-4 w-4 text-accent" />
                    <span className="max-w-[120px] truncate">{user.name}</span>
                    <ChevronDown className="h-3.5 w-3.5 text-muted" />
                  </button>
                </DropdownMenu.Trigger>
                <DropdownMenu.Portal>
                  <DropdownMenu.Content
                    align="end"
                    sideOffset={6}
                    className="z-50 w-52 rounded-card border border-border bg-canvas p-1.5 shadow-lg"
                  >
                    <div className="border-b border-border px-2.5 py-2">
                      <p className="truncate text-xs font-semibold text-heading">{user.name}</p>
                      <p className="font-mono text-[11px] text-muted">{user.role}</p>
                    </div>
                    <DropdownMenu.Item
                      onSelect={() => navigate('/app/settings')}
                      className="mt-1 flex cursor-pointer items-center gap-2 rounded-btn px-2.5 py-2 text-xs font-medium text-heading outline-none hover:bg-surface"
                    >
                      <Settings className="h-3.5 w-3.5 text-muted" />
                      Settings
                    </DropdownMenu.Item>
                    <DropdownMenu.Item
                      onSelect={() => void handleSignOut()}
                      className="flex cursor-pointer items-center gap-2 rounded-btn px-2.5 py-2 text-xs font-medium text-alert outline-none hover:bg-red-50"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Sign out
                    </DropdownMenu.Item>
                  </DropdownMenu.Content>
                </DropdownMenu.Portal>
              </DropdownMenu.Root>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="inline-flex h-[40px] items-center rounded-btn px-3.5 text-sm font-medium text-heading hover:bg-surface"
              >
                Sign in
              </Link>
              <Link
                to="/pilot"
                className="inline-flex h-[40px] items-center justify-center rounded-btn bg-primary px-4 text-sm font-medium text-white transition-colors hover:bg-primary-hover"
              >
                Request a pilot
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-btn border border-border text-heading md:hidden"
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
          className="border-t border-border bg-canvas px-4 pb-5 pt-3 md:hidden"
        >
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {PUBLIC_NAV.map((item) => (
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
            {user ? (
              <Link
                to="/app"
                onClick={() => setMobileOpen(false)}
                className="mt-2 inline-flex h-[44px] items-center justify-center rounded-btn bg-primary px-4 text-sm font-medium text-white"
              >
                Open Workspace ({BRAND.name})
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="mt-2 inline-flex h-[44px] items-center justify-center rounded-btn border border-border bg-surface px-4 text-sm font-medium text-heading"
                >
                  Sign in
                </Link>
                <Link
                  to="/pilot"
                  onClick={() => setMobileOpen(false)}
                  className="mt-2 inline-flex h-[44px] items-center justify-center rounded-btn bg-primary px-4 text-sm font-medium text-white"
                >
                  Request a pilot
                </Link>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
