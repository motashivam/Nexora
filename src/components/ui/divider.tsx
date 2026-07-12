import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

export interface DividerProps extends ComponentProps<'div'> {
  /** Optional centered caption — "or", "today", a date… */
  label?: string;
}

export function Divider({ label, className, ...props }: DividerProps) {
  if (!label) {
    return <div role="separator" className={cn('h-px w-full bg-divider', className)} {...props} />;
  }

  return (
    <div role="separator" className={cn('flex items-center gap-4', className)} {...props}>
      <span aria-hidden className="h-px flex-1 bg-divider" />
      <span className="text-[11px] uppercase tracking-[0.24em] text-faint">{label}</span>
      <span aria-hidden className="h-px flex-1 bg-divider" />
    </div>
  );
}
