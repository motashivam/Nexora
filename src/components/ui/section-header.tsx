import type { ComponentProps, ReactNode } from 'react';

import { cn } from '@/lib/utils';

export interface SectionHeaderProps extends ComponentProps<'div'> {
  /** Small gold tracking line above the title — module or context name. */
  eyebrow?: string;
  title: string;
  description?: string;
  /** Right-aligned slot for actions (buttons, badges, filters). */
  action?: ReactNode;
  as?: 'h1' | 'h2' | 'h3';
}

const titleSizes: Record<NonNullable<SectionHeaderProps['as']>, string> = {
  h1: 'text-4xl md:text-5xl',
  h2: 'text-2xl',
  h3: 'text-xl',
};

export function SectionHeader({
  eyebrow,
  title,
  description,
  action,
  as: Heading = 'h2',
  className,
  ...props
}: SectionHeaderProps) {
  return (
    <div className={cn('flex flex-wrap items-start justify-between gap-4', className)} {...props}>
      <div className="max-w-2xl">
        {eyebrow ? <p className="text-xs uppercase tracking-[0.28em] text-gold-deep">{eyebrow}</p> : null}
        <Heading className={cn('mt-2 font-semibold leading-tight text-foreground', titleSizes[Heading])}>
          {title}
        </Heading>
        {description ? <p className="mt-2 text-sm leading-7 text-muted">{description}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
