'use client';

import { motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { DURATIONS, EASE_LUXURY, fadeRise, scaleIn, staggerContainer } from '@/lib/motion';

export function MotionShowcase() {
  const [replayKey, setReplayKey] = useState(0);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="font-mono text-xs leading-6 text-muted">
          ease-luxury cubic-bezier({EASE_LUXURY.join(', ')}) · fast {DURATIONS.fast}s · base {DURATIONS.base}s ·
          slow {DURATIONS.slow}s
        </p>
        <Button variant="secondary" size="sm" onClick={() => setReplayKey((key) => key + 1)}>
          <RotateCcw />
          Replay
        </Button>
      </div>

      <motion.div
        key={replayKey}
        variants={staggerContainer()}
        initial="hidden"
        animate="visible"
        className="mt-6 grid gap-4 sm:grid-cols-3"
      >
        {['Metrics settle first', 'Then supporting panels', 'Then fine detail'].map((title, index) => (
          <motion.div key={title} variants={fadeRise}>
            <Card variant="tile" padding="sm">
              <p className="font-mono text-xs text-gold-deep">fadeRise · {index + 1}</p>
              <p className="mt-2 text-sm leading-6 text-muted">{title}</p>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      <motion.div key={`scale-${replayKey}`} variants={scaleIn} initial="hidden" animate="visible" className="mt-4">
        <Card variant="luxury" padding="sm">
          <p className="font-mono text-xs text-gold-deep">scaleIn</p>
          <p className="mt-2 text-sm leading-6 text-muted">
            Overlays and featured cards enter at 94% scale and settle without bounce — weighted, never springy.
          </p>
        </Card>
      </motion.div>
    </div>
  );
}
