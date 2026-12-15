import { X } from 'lucide-react';
import { useToastStore } from '../../lib/store/toastStore';

export function ToastContainer() {
  const { toasts, dismissToast } = useToastStore();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-50 flex max-w-sm flex-col gap-2"
      role="status"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const borderTone =
          toast.tone === 'success'
            ? 'border-l-4 border-l-success'
            : toast.tone === 'alert'
              ? 'border-l-4 border-l-alert'
              : 'border-l-4 border-l-accent';

        return (
          <div
            key={toast.id}
            className={`flex items-start justify-between gap-3 rounded-card border border-border bg-canvas p-4 shadow-card ${borderTone}`}
          >
            <div>
              <p className="text-sm font-semibold text-heading">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-xs text-body">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="rounded p-1 text-muted hover:bg-surface hover:text-heading"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
