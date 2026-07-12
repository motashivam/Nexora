import { useId, type ComponentProps } from 'react';

import { fieldClasses } from '@/components/ui/input';
import { cn } from '@/lib/utils';

export interface TextareaProps extends ComponentProps<'textarea'> {
  label?: string;
  hint?: string;
  error?: string;
}

export function Textarea({ label, hint, error, id, rows = 3, className, ...props }: TextareaProps) {
  const autoId = useId();
  const textareaId = id ?? autoId;
  const hintId = hint ? `${textareaId}-hint` : undefined;
  const errorId = error ? `${textareaId}-error` : undefined;

  return (
    <div className="w-full">
      {label ? (
        <label htmlFor={textareaId} className="mb-2 block text-sm text-silver">
          {label}
        </label>
      ) : null}
      <textarea
        id={textareaId}
        rows={rows}
        aria-invalid={error ? true : undefined}
        aria-describedby={[hintId, errorId].filter(Boolean).join(' ') || undefined}
        className={cn(fieldClasses, 'py-3 leading-6', error && 'border-danger/50 focus:border-danger/70', className)}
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
