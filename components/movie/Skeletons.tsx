import { cn } from '@/lib/utils';

export function MovieCardSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'shrink-0 overflow-hidden rounded-xl bg-card',
        className,
      )}
    >
      <div className="aspect-[2/3] skeleton-shimmer" />
      <div className="space-y-2 p-3">
        <div className="h-4 w-3/4 rounded skeleton-shimmer" />
        <div className="h-3 w-1/2 rounded skeleton-shimmer" />
      </div>
    </div>
  );
}

export function MovieRowSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="flex gap-4 overflow-hidden">
      {Array.from({ length: count }).map((_, i) => (
        <MovieCardSkeleton key={i} className="w-[160px] sm:w-[180px]" />
      ))}
    </div>
  );
}

export function HeroSkeleton() {
  return (
    <div className="relative h-[70vh] min-h-[500px] w-full overflow-hidden">
      <div className="absolute inset-0 skeleton-shimmer" />
      <div className="relative z-10 mx-auto flex h-full max-w-7xl items-end px-4 pb-12 sm:px-6 lg:px-8">
        <div className="w-full max-w-2xl space-y-4">
          <div className="h-10 w-3/4 rounded skeleton-shimmer" />
          <div className="h-4 w-1/2 rounded skeleton-shimmer" />
          <div className="h-20 w-full rounded skeleton-shimmer" />
          <div className="flex gap-3">
            <div className="h-10 w-36 rounded skeleton-shimmer" />
            <div className="h-10 w-36 rounded skeleton-shimmer" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function MovieGridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
      {Array.from({ length: count }).map((_, i) => (
        <MovieCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function MovieDetailSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="relative h-[50vh] min-h-[400px] w-full skeleton-shimmer" />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row">
          <div className="h-80 w-56 shrink-0 rounded-xl skeleton-shimmer" />
          <div className="flex-1 space-y-4">
            <div className="h-8 w-2/3 rounded skeleton-shimmer" />
            <div className="h-4 w-1/3 rounded skeleton-shimmer" />
            <div className="h-24 w-full rounded skeleton-shimmer" />
            <div className="flex gap-3">
              <div className="h-10 w-36 rounded skeleton-shimmer" />
              <div className="h-10 w-36 rounded skeleton-shimmer" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
