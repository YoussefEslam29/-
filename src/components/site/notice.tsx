import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** A short message above the bottom bar. Keep it on the page even when empty, or a screen reader misses the first one. */
export function Notice({ children, bad = false, className }: { children?: ReactNode; bad?: boolean; className?: string }) {
  return (
    <div role="status" className={cn('pointer-events-none fixed inset-x-4 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-40 flex justify-center md:bottom-6', className)}>
      {children && (
        <div className={cn('pointer-events-auto flex min-h-12 max-w-md animate-in items-center gap-3 rounded-2xl px-4 py-2 font-medium shadow-lg fade-in slide-in-from-bottom-2 motion-reduce:animate-none',
          bad ? 'bg-destructive text-background' : 'bg-foreground text-background')}>
          {children}
        </div>
      )}
    </div>
  );
}
