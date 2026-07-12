import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

/** Shimmering placeholder — size it with className (h-4 w-40, size-24…). */
export function Skeleton({ className, ...props }: ComponentProps<'div'>) {
  return <div aria-hidden className={cn('skeleton-shimmer rounded-tile', className)} {...props} />;
}
