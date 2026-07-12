'use client';

import { formatINRCompact } from '@/lib/format';

interface TooltipEntry {
  name?: string | number;
  value?: string | number;
  color?: string;
  fill?: string;
}

interface ChartTooltipProps {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string | number;
  formatValue?: (value: number) => string;
}

/** Shared dark tooltip for all Recharts surfaces — elevated card, mono values. */
export function ChartTooltip({ active, payload, label, formatValue = formatINRCompact }: ChartTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-tile border border-divider bg-elevated px-4 py-3 shadow-card">
      {label !== undefined ? (
        <p className="mb-2 text-[10px] uppercase tracking-[0.22em] text-faint">{label}</p>
      ) : null}
      <div className="space-y-1.5">
        {payload.map((entry, index) => (
          <div key={`${entry.name}-${index}`} className="flex items-center gap-2.5">
            <span
              aria-hidden
              className="size-2 shrink-0 rounded-full"
              style={{ backgroundColor: entry.color ?? entry.fill ?? 'currentColor' }}
            />
            <span className="text-xs text-muted">{entry.name}</span>
            <span className="ml-auto pl-4 font-mono text-xs text-foreground">
              {typeof entry.value === 'number' ? formatValue(entry.value) : entry.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
