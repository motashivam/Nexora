'use client';

import { useEffect } from 'react';
import { ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#050505] text-white">
      <div className="flex max-w-md flex-col items-center text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-950/30">
          <ShieldAlert className="h-8 w-8 text-red-500" />
        </div>
        <h2 className="mt-6 text-2xl font-semibold silver-text">An error occurred</h2>
        <p className="mt-2 text-sm text-[#B8B8B8]">
          Our systems encountered an unexpected issue while loading this page.
        </p>
        <Button onClick={reset} className="mt-8 bg-[#E6B04A] text-black hover:bg-[#E6B04A]/90">
          Try Again
        </Button>
      </div>
    </div>
  );
}
