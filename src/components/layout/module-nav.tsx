'use client';

import Link from 'next/link';
import { LayoutDashboard, Target, Brain, Bot, UserCheck } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'goals', label: 'Goals', icon: Target },
  { id: 'intelligence', label: 'Intelligence', icon: Brain },
  { id: 'avatar', label: 'AI Advisory', icon: Bot },
  { id: 'rm', label: 'RM Hub', icon: UserCheck },
];

export function ModuleNav({ activeTab, customerId }: { activeTab: string; customerId: string }) {
  const customerParam = customerId ? `&customer=${customerId}` : '';

  return (
    <nav className="sticky top-[73px] z-40 hidden md:block border-b border-white/5 bg-[rgba(5,5,5,0.76)] backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl gap-2 px-6 py-2 lg:px-10">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;
          return (
            <Link
              key={tab.id}
              href={`/?tab=${tab.id}${customerParam}`}
              className={cn(
                'relative flex items-center gap-2 px-4 py-2.5 rounded-sm text-sm font-medium transition-all duration-200',
                isActive 
                  ? 'text-gold'
                  : 'text-muted hover:text-foreground'
              )}
            >
              {isActive && (
                <motion.div
                  layoutId="activeTabGlow"
                  className="absolute inset-0 rounded-sm border border-gold/20 bg-gold-tint -z-10"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                />
              )}
              <Icon className={cn('size-4 transition-colors', isActive ? 'text-gold' : 'text-faint')} />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
