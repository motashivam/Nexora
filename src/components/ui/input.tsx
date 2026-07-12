import { useId, type ComponentProps } from 'react';

import { cn } from '@/lib/utils';

export const fieldClasses =
  'w-full rounded-xl border border-white/8 bg-white/4 px-4 text-sm text-foreground placeholder:text-placeholder outline-none transition-all duration-300 focus:border-gold/45 focus:bg-white/5 focus:shadow-glow disabled:cursor-not-allowed disabled:opacity-50';

export interface InputProps extends ComponentProps<'input'> {
  label?: string;
  hint?: string;
  error?: string;
}

export function Input({ label, hint, error, id, className, ...props }: InputProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;

  return (
    <div className="w-full">
      {label ? (
        <label htmlFor={inputId} className="mb-2 block text-sm text-silver">
          {label}
        </label>
      ) : null}
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={[hintId, errorId].filter(Boolean).join(' ') || undefined}
        className={cn(fieldClasses, 'h-11', error && 'border-danger/50 focus:border-danger/70', className)}
        {...props}
      />
      {hint && !error ? (
        <p id={hintId} className="mt-2 text-xs leading-5 text-faint">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="mt-2 text-xs leading-5 text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
