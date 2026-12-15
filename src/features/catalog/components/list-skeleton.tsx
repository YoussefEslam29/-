import { Skeleton } from '@/components/ui/skeleton';

export function ListSkeleton() {
  return (
    <div className="space-y-3 py-3">
      {[0, 1, 2, 3].map((row) => <Skeleton key={row} className="h-22 w-full" />)}
    </div>
  );
}
