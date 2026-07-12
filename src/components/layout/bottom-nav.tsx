'use client';

import Link from 'next/link';
import { LayoutDashboard, Target, Brain, Bot, UserCheck } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'goals', label: 'Goals', icon: Target },
  { id: 'intelligence', label: 'Intel', icon: Brain },
  { id: 'avatar', label: 'Advisory', icon: Bot },
  { id: 'rm', label: 'RM Hub', icon: UserCheck },
];

export function BottomNav({ activeTab, customerId }: { activeTab: string; customerId: string }) {
  const customerParam = customerId ? `&customer=${customerId}` : '';

  return (
    <nav className="fixed bottom-0 inset-x-0 z-50 md:hidden glass border-t border-white/5 bg-[rgba(5,5,5,0.85)] backdrop-blur-2xl pb-safe">
      <div className="flex items-center justify-around h-16 px-4">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;
          return (
            <Link
              key={tab.id}
              href={`/?tab=${tab.id}${customerParam}`}
              className={cn(
                'relative flex flex-col items-center justify-center w-14 h-12 rounded-lg transition-all duration-200',
                isActive ? 'text-gold' : 'text-faint hover:text-muted'
              )}
            >
              {isActive && (
                <motion.div
                  layoutId="mobileActiveTab"
                  className="absolute inset-0 rounded-lg bg-gold/5 -z-10"
                  transition={{ type: 'spring', stiffness: 350, damping: 28 }}
                />
              )}
              <Icon className={cn('size-5 mb-0.5', isActive ? 'text-gold' : 'text-faint')} />
              <span className="text-[10px] font-medium tracking-wide">{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
