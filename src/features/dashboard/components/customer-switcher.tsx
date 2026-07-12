'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useTransition } from 'react';
import { UsersRound } from 'lucide-react';

import { useUserStore } from '@/store/user-store';
import type { Persona } from '@/types/wealth';

interface CustomerSwitcherProps {
  personas: Persona[];
  activeCustomerId: string;
  activeFirstName: string;
  activeLastName: string;
}

/**
 * Demo persona switcher — shows NEXORA scaling across retail and
 * liability segments. Also syncs the active customer into the client
 * store so later client modules (avatar, voice) know who is signed in.
 */
export function CustomerSwitcher({
  personas,
  activeCustomerId,
  activeFirstName,
  activeLastName,
}: CustomerSwitcherProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const setUserInfo = useUserStore((state) => state.setUserInfo);

  useEffect(() => {
    setUserInfo({ customerId: activeCustomerId, firstName: activeFirstName, lastName: activeLastName });
  }, [activeCustomerId, activeFirstName, activeLastName, setUserInfo]);

  return (
    <label className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.02] py-1 pl-3 pr-1 text-xs text-muted transition-colors focus-within:border-gold/40 hover:border-gold/25">
      <UsersRound aria-hidden className="size-3.5 shrink-0 text-gold-deep" />
      <span className="sr-only">Switch demo customer</span>
      <select
        value={activeCustomerId}
        disabled={isPending}
        onChange={(event) => {
          const id = event.target.value;
          startTransition(() => router.push(`/?customer=${id}`, { scroll: false }));
        }}
        className="max-w-44 cursor-pointer appearance-none rounded-full bg-transparent py-1.5 pr-2 text-xs text-silver outline-none disabled:opacity-60 [&>option]:bg-elevated [&>option]:text-foreground"
      >
        {personas.map((persona) => (
          <option key={persona.customerId} value={persona.customerId}>
            {persona.name} · {persona.segment}
          </option>
        ))}
      </select>
    </label>
  );
}
