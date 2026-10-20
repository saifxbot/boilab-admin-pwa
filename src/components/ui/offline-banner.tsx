'use client';

import { WifiOff } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Shows a banner when the browser is offline. Hidden when online.
 */
export function OfflineBanner({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'fixed top-0 left-0 right-0 z-50 flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium bg-amber-500 text-white',
        className,
      )}
    >
      <WifiOff className="h-3 w-3" />
      <span>
        You appear to be offline. Changes will sync when you reconnect.
      </span>
    </div>
  );
}
