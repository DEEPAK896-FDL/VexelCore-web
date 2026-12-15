import { useEffect, useState } from 'react';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { Command } from 'cmdk';
import {
  Activity,
  ChevronDown,
  Code2,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  ShieldAlert,
  ScanText,
  User,
  X,
} from 'lucide-react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { Logo } from '../components/ui/Logo';
import { ToastContainer } from '../components/ui/ToastContainer';
import { useAuthStore } from '../lib/store/authStore';

const APP_NAV = [
  { to: '/app', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/app/scanner', label: 'Intent Scanner', icon: ScanText, end: false },
  { to: '/app/simulator', label: 'Attack Simulator', icon: ShieldAlert, end: false },
  { to: '/app/soc', label: 'Bank Console', icon: Activity, end: false },
  { to: '/app/integration', label: 'SDK Integration', icon: Code2, end: false },
  { to: '/app/settings', label: 'Settings', icon: Settings, end: false },
];

const BREADCRUMB_MAP: Record<string, string> = {
  '/app': 'Overview',
  '/app/scanner': 'Intent Scanner',
  '/app/simulator': 'Attack Simulator',
  '/app/soc': 'Bank Console',
  '/app/integration': 'SDK Integration',
  '/app/settings': 'Settings',
};

export function AppShell() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleSignOut = async () => {
    await logout();
    navigate('/');
  };

  const currentCrumb = BREADCRUMB_MAP[location.pathname] ?? 'Workspace';

  return (
    <div className="flex min-h-screen bg-surface text-body">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden shrink-0 flex-col border-r border-border bg-canvas transition-all lg:flex ${
          collapsed ? 'w-[72px]' : 'w-60'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-border px-4">
          {!collapsed && <Logo to="/app" />}
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="rounded-btn p-1.5 text-muted hover:bg-surface hover:text-heading"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3" aria-label="Workspace navigation">
          {APP_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-btn px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-surface text-accent'
                      : 'text-body hover:bg-surface hover:text-heading'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                {!collapsed && <span>{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-border p-3">
          <Link
            to="/"
            className="flex items-center gap-3 rounded-btn px-3 py-2 text-xs font-medium text-muted hover:bg-surface hover:text-heading"
          >
            <Home className="h-4 w-4 shrink-0" strokeWidth={1.5} />
            {!collapsed && <span>Public site</span>}
          </Link>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-canvas px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen((p) => !p)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-btn border border-border text-heading lg:hidden"
              aria-label="Toggle workspace menu"
            >
              {mobileNavOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm">
              <Link to="/app" className="text-muted hover:text-heading">
                Workspace
              </Link>
              <span className="text-muted">/</span>
              <span className="font-semibold text-heading">{currentCrumb}</span>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              className="hidden items-center gap-2 rounded-btn border border-border bg-surface px-3 py-1.5 text-xs text-muted hover:text-heading sm:inline-flex"
            >
              <Search className="h-3.5 w-3.5" />
              <span>Jump to…</span>
              <kbd className="rounded border border-border bg-canvas px-1.5 py-0.5 font-mono text-[10px]">
                Ctrl K
              </kbd>
            </button>

            <DropdownMenu.Root>
              <DropdownMenu.Trigger asChild>
                <button
                  type="button"
                  className="inline-flex h-10 items-center gap-2 rounded-btn border border-border bg-canvas px-3 text-sm font-medium text-heading hover:bg-surface"
                >
                  <User className="h-4 w-4 text-accent" />
                  <span className="hidden max-w-[140px] truncate sm:inline">
                    {user?.name ?? 'User'}
                  </span>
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
                    <p className="truncate text-xs font-semibold text-heading">{user?.name}</p>
                    <p className="font-mono text-[11px] text-muted">{user?.role}</p>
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
          </div>
        </header>

        {/* Mobile drawer */}
        {mobileNavOpen && (
          <div className="border-b border-border bg-canvas p-3 lg:hidden">
            <nav className="grid gap-1">
              {APP_NAV.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileNavOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 rounded-btn px-3 py-2 text-sm font-medium ${
                        isActive ? 'bg-surface text-accent' : 'text-body hover:bg-surface'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </NavLink>
                );
              })}
            </nav>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>

      {/* Command Palette (cmdk) */}
      {cmdOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/40 pt-24"
          onClick={() => setCmdOpen(false)}
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-card border border-border bg-canvas shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <Command label="Command Menu">
              <div className="flex items-center border-b border-border px-3">
                <Search className="h-4 w-4 text-muted" />
                <Command.Input
                  autoFocus
                  placeholder="Navigate to…"
                  className="h-11 w-full bg-transparent px-3 text-sm text-heading outline-none"
                />
              </div>
              <Command.List className="max-h-64 overflow-y-auto p-2">
                <Command.Empty className="py-6 text-center text-xs text-muted">
                  No matching route.
                </Command.Empty>
                {APP_NAV.map((item) => (
                  <Command.Item
                    key={item.to}
                    value={item.label}
                    onSelect={() => {
                      navigate(item.to);
                      setCmdOpen(false);
                    }}
                    className="flex cursor-pointer items-center gap-2.5 rounded-btn px-3 py-2 text-sm text-heading aria-selected:bg-surface aria-selected:text-accent"
                  >
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </Command.Item>
                ))}
              </Command.List>
            </Command>
          </div>
        </div>
      )}

      <ToastContainer />
    </div>
  );
}
