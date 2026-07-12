import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

const cardVariants = cva('relative transition-all duration-300', {
  variants: {
    variant: {
      default: 'glass rounded-xl shadow-xs hover:shadow-glow hover:border-white/12',
      luxury: 'glass-gold rounded-2xl shadow-md hover:shadow-glow-strong hover:border-gold/30',
      tile: 'glass-elevated rounded-lg shadow-sm',
      ghost: 'rounded-xl border border-divider bg-transparent',
    },
    padding: {
      none: 'p-0',
      sm: 'p-4',
      md: 'p-6',
      lg: 'p-8',
    },
  },
  defaultVariants: {
    variant: 'default',
    padding: 'md',
  },
});

export type CardProps = ComponentProps<'div'> & VariantProps<typeof cardVariants>;

export function Card({ className, variant, padding, ...props }: CardProps) {
  return <div className={cn(cardVariants({ variant, padding }), className)} {...props} />;
}

export { cardVariants };
