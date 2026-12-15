import * as Tooltip from '@radix-ui/react-tooltip';
import { Info } from 'lucide-react';
import type { EngineKind } from '../../lib/engine/types';

interface EngineBadgeProps {
  engine: EngineKind;
  modelDetail?: string;
}

export function EngineBadge({ engine, modelDetail }: EngineBadgeProps) {
  const label =
    engine === 'onnx' ? (modelDetail ?? 'TinyBERT INT8 (ONNX)') : 'Rule-based engine';

  const tooltipText =
    engine === 'onnx'
      ? 'Quantized TinyBERT model running locally via WebAssembly.'
      : 'Deterministic weighted pattern engine running locally in your browser with zero network calls.';

  return (
    <Tooltip.Provider delayDuration={150}>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>
          <span
            tabIndex={0}
            className="inline-flex cursor-help items-center gap-1.5 rounded border border-border bg-canvas px-2 py-0.5 font-mono text-xs text-heading"
          >
            {label}
            <Info className="h-3 w-3 text-muted" />
          </span>
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content
            sideOffset={6}
            className="z-50 max-w-xs rounded-btn border border-border bg-heading px-3 py-2 text-xs text-white shadow-md"
          >
            {tooltipText}
            <Tooltip.Arrow className="fill-heading" />
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  );
}
