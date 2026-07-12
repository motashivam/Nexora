'use client';

import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

import { DURATIONS, EASE_LUXURY, viewportOnce } from '@/lib/motion';

/**
 * Scroll-reveal wrapper for server-rendered sections: rises and settles
 * once when entering the viewport. Keeps framer-motion out of RSC files.
 */
export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={viewportOnce}
      transition={{ duration: DURATIONS.base, ease: EASE_LUXURY, delay }}
    >
      {children}
    </motion.div>
  );
}
