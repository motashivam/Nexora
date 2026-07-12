import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] [&_svg]:size-3.5 [&_svg]:shrink-0',
  {
    variants: {
      tone: {
        gold: 'border-gold/20 bg-gold/8 text-gold backdrop-blur-xs',
        silver: 'border-white/10 bg-white/4 text-silver backdrop-blur-xs',
        neutral: 'border-white/8 bg-white/3 text-muted backdrop-blur-xs',
        success: 'border-success/20 bg-success/8 text-success backdrop-blur-xs',
        warning: 'border-warning/20 bg-warning/8 text-warning backdrop-blur-xs',
        danger: 'border-danger/20 bg-danger/8 text-danger backdrop-blur-xs',
        outline: 'border-gold/30 bg-transparent text-gold-bright shadow-glow-xs',
      },
    },
    defaultVariants: {
      tone: 'neutral',
    },
  },
);

export interface BadgeProps extends ComponentProps<'span'>, VariantProps<typeof badgeVariants> {
  /** Small leading dot in the current tone — for live/state chips. */
  withDot?: boolean;
}

export function Badge({ className, tone, withDot = false, children, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ tone }), className)} {...props}>
      {withDot ? <span aria-hidden className="size-1.5 rounded-full bg-current" /> : null}
      {children}
    </span>
  );
}

export { badgeVariants };
