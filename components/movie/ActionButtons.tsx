'use client';

import { useState } from 'react';
import { Play, Heart, Info, Share2 } from 'lucide-react';
import type { Movie } from '@/lib/types';
import { TrailerModal } from '@/components/trailer/TrailerModal';
import { useWatchlist } from '@/components/layout/WatchlistProvider';
import { cn } from '@/lib/utils';

interface TrailerButtonProps {
  movie: Movie;
  variant?: 'primary' | 'secondary';
  className?: string;
  label?: string;
}

export function TrailerButton({
  movie,
  variant = 'primary',
  className,
  label = 'Watch Trailer',
}: TrailerButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className={cn(
          'flex items-center gap-2 rounded-lg px-5 py-2.5 text-base font-semibold transition-all',
          variant === 'primary'
            ? 'bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/20'
            : 'glass text-foreground hover:bg-secondary',
          className,
        )}
      >
        <Play className="h-4 w-4 fill-current" />
        {label}
      </button>
      <TrailerModal
        videoId={movie.youtube_video_id}
        title={movie.title}
        open={open}
        onClose={() => setOpen(false)}
      />
    </>
  );
}

export function ShareButton({ title }: { title: string }) {
  return (
    <button
      onClick={() => {
        if (typeof navigator !== 'undefined') {
          const url = window.location.href;
          if (navigator.share) {
            navigator.share({ title, url }).catch(() => {});
          } else {
            navigator.clipboard?.writeText(url).catch(() => {});
          }
        }
      }}
      className="flex items-center gap-2 rounded-lg glass px-5 py-2.5 text-base font-semibold text-foreground transition-all hover:bg-secondary"
    >
      <Share2 className="h-4 w-4" />
      Share
    </button>
  );
}

interface WatchlistButtonProps {
  movie: Movie;
  className?: string;
}

export function WatchlistButton({ movie, className }: WatchlistButtonProps) {
  const { toggle, has } = useWatchlist();
  const inList = has(movie.id);

  return (
    <button
      onClick={() => toggle(movie.id)}
      className={cn(
        'flex items-center gap-2 rounded-lg px-5 py-2.5 text-base font-semibold transition-all',
        inList
          ? 'bg-primary/10 text-primary hover:bg-primary/20'
          : 'glass text-foreground hover:bg-secondary',
        className,
      )}
    >
      <Heart className={cn('h-4 w-4', inList && 'fill-current')} />
      {inList ? 'In Watchlist' : 'Add to Watchlist'}
    </button>
  );
}
