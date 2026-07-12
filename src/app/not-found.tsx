import Link from 'next/link';
import { MapPinOff } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#050505] text-white">
      <div className="flex max-w-md flex-col items-center text-center">
        <MapPinOff className="h-12 w-12 text-[#E6B04A]" />
        <h2 className="mt-6 text-3xl font-semibold gold-text">Page Not Found</h2>
        <p className="mt-4 text-[#B8B8B8]">
          The resource you are looking for does not exist or has been moved.
        </p>
        <Link href="/" className="mt-8">
          <Button variant="secondary">Return to Dashboard</Button>
        </Link>
      </div>
    </div>
  );
}
