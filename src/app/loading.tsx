import { Loader2 } from 'lucide-react';

export default function Loading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#050505]">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="h-10 w-10 animate-spin text-[#E6B04A]" />
        <p className="text-sm tracking-widest text-[#B8B8B8] uppercase">Loading NEXORA...</p>
      </div>
    </div>
  );
}
