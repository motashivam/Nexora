import { cva, type VariantProps } from 'class-variance-authority';
import { Loader2 } from 'lucide-react';
import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full border font-medium transition-all duration-300 ease-luxury focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/45 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary:
          'border-gold/30 bg-gradient-to-r from-gold-deep via-gold to-gold-bright text-black shadow-glow hover:shadow-glow-strong hover:scale-[1.02] border-t-white/20',
        secondary:
          'border-white/8 bg-white/4 text-silver hover:border-gold/30 hover:bg-white/8 hover:text-white backdrop-blur-sm',
        outline: 'border-gold/25 bg-transparent text-gold hover:border-gold/60 hover:bg-gold-tint hover:shadow-glow',
        ghost: 'border-transparent bg-transparent text-silver hover:bg-white/4 hover:text-white',
        danger: 'border-danger/25 bg-danger/5 text-danger hover:border-danger/45 hover:bg-danger/10',
      },
      size: {
        sm: 'h-9 px-4 text-xs',
        md: 'h-11 px-5 text-sm',
        lg: 'h-13 px-7 text-base',
        icon: 'size-11 px-0',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
);

export interface ButtonProps extends ComponentProps<'button'>, VariantProps<typeof buttonVariants> {
  isLoading?: boolean;
}

export function Button({ className, variant, size, isLoading = false, disabled, children, ...props }: ButtonProps) {
  return (
    <button
      className={cn(buttonVariants({ variant, size }), className)}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      {...props}
    >
      {isLoading ? <Loader2 className="animate-spin" aria-hidden /> : null}
      {children}
    </button>
  );
}

export { buttonVariants };
