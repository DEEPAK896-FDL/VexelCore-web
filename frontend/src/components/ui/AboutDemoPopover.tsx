import * as Popover from '@radix-ui/react-popover';
import { Info, X } from 'lucide-react';

export function AboutDemoPopover() {
  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <button
          type="button"
          className="inline-flex items-center gap-1.5 rounded-btn border border-border bg-canvas px-3 py-1.5 text-xs font-medium text-heading transition-colors hover:bg-surface"
        >
          <Info className="h-3.5 w-3.5 text-accent" />
          About this demo
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          sideOffset={8}
          align="end"
          className="z-50 w-80 rounded-card border border-border bg-canvas p-4 text-xs text-body shadow-lg"
        >
          <div className="flex items-start justify-between gap-2">
            <p className="font-display text-sm font-semibold text-heading">
              About this interactive demo
            </p>
            <Popover.Close
              className="rounded p-0.5 text-muted hover:bg-surface hover:text-heading"
              aria-label="Close"
            >
              <X className="h-3.5 w-3.5" />
            </Popover.Close>
          </div>
          <div className="mt-3 space-y-2.5 leading-relaxed">
            <p>
              <strong className="text-heading">What is real:</strong> SMS and URL risk scoring runs
              directly in your browser with measured latency and zero outbound uploads.
            </p>
            <p>
              <strong className="text-heading">What is simulated:</strong> OS device signals,
              live bank console telemetry, and account sign-in are simulated in this browser until
              the production backend is connected.
            </p>
          </div>
          <Popover.Arrow className="fill-canvas" />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
