import { LogOut, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router';
import { Badge } from '../../components/ui/Badge';
import { useDocumentMeta } from '../../lib/hooks/useDocumentMeta';
import { useAuthStore } from '../../lib/store/authStore';
import { useToastStore } from '../../lib/store/toastStore';

export default function AppSettingsPage() {
  useDocumentMeta({
    title: 'Settings',
    description: 'Manage your session profile and browser-local evaluation data.',
  });

  const navigate = useNavigate();
  const { user, logout, clearLocalData } = useAuthStore();
  const pushToast = useToastStore((s) => s.pushToast);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const handleClear = async () => {
    await clearLocalData();
    pushToast({ title: 'Local data cleared', tone: 'info' });
    navigate('/login');
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-heading">Account &amp; Settings</h1>
        <p className="text-sm text-body">Manage your active evaluation session.</p>
      </div>

      <div className="rounded-card border border-border bg-canvas p-6 shadow-card">
        <h2 className="font-display text-base font-semibold text-heading">Profile</h2>
        <dl className="mt-4 space-y-3 text-sm">
          <div className="flex items-center justify-between border-b border-border pb-2.5">
            <dt className="text-muted">Name</dt>
            <dd className="font-medium text-heading">{user?.name}</dd>
          </div>
          <div className="flex items-center justify-between border-b border-border pb-2.5">
            <dt className="text-muted">Email</dt>
            <dd className="font-mono text-xs text-heading">{user?.email}</dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-muted">Role</dt>
            <dd>
              <Badge>{user?.role}</Badge>
            </dd>
          </div>
        </dl>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => void handleLogout()}
          className="inline-flex h-10 items-center gap-2 rounded-btn border border-border bg-canvas px-4 text-xs font-medium text-heading hover:bg-surface"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
        <button
          type="button"
          onClick={() => void handleClear()}
          className="inline-flex h-10 items-center gap-2 rounded-btn border border-red-200 bg-red-50 px-4 text-xs font-medium text-alert hover:bg-red-100"
        >
          <Trash2 className="h-4 w-4" />
          Clear local data
        </button>
      </div>
    </div>
  );
}
