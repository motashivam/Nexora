import Image from 'next/image';

import { cn } from '@/lib/utils';

type LogoSize = 'sm' | 'md' | 'lg';

const markSizes: Record<LogoSize, string> = {
  sm: 'size-9 rounded-xl',
  md: 'size-12 rounded-2xl',
  lg: 'size-24 rounded-[28px]',
};

export interface LogoProps {
  size?: LogoSize;
  /** Adds the NEXORA / WealthOS text lockup beside the mark. */
  withWordmark?: boolean;
  className?: string;
}

export function Logo({ size = 'md', withWordmark = false, className }: LogoProps) {
  const mark = (
    <div
      className={cn(
        'relative shrink-0 overflow-hidden border border-gold/20 bg-black/60 shadow-glow',
        markSizes[size],
      )}
    >
      <Image src="/nexora-logo.jpeg" alt="NEXORA logo" fill sizes="96px" className="object-cover" priority />
    </div>
  );

  if (!withWordmark) return <div className={className}>{mark}</div>;

  return (
    <div className={cn('flex items-center gap-4', className)}>
      {mark}
      <div>
        <p className={cn('silver-text font-semibold tracking-[0.18em]', size === 'lg' ? 'text-2xl' : 'text-lg')}>
          NEXORA
        </p>
        <p className="mt-0.5 text-[10px] uppercase tracking-[0.32em] text-gold-deep">WealthOS</p>
      </div>
    </div>
  );
}
