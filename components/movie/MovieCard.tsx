'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Star, Play, Info, Heart } from 'lucide-react';
import type { Movie } from '@/lib/types';
import { useWatchlist } from '@/components/layout/WatchlistProvider';
import { cn } from '@/lib/utils';

interface MovieCardProps {
  movie: Movie;
  showBadges?: boolean;
  className?: string;
  priority?: boolean;
}

export function MovieCard({
  movie,
  showBadges = true,
  className,
  priority = false,
}: MovieCardProps) {
  const { toggle, has } = useWatchlist();
  const inWatchlist = has(movie.id);

  return (
    <div
      className={cn(
        'group relative shrink-0 overflow-hidden rounded-xl bg-card card-shadow transition-all duration-300 hover:scale-[1.03] hover:card-shadow',
        className,
      )}
    >
      <a href={`/movie/${movie.slug}`} className="block">
        <div className="relative aspect-[2/3] overflow-hidden">
          <Image
            src={movie.poster_path}
            alt={`${movie.title} poster`}
            fill
            sizes="200px"
            priority={priority}
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background/95 via-background/10 to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-90" />

          {/* Badges */}
          {showBadges && (
            <div className="absolute left-2 top-2 flex flex-col gap-1">
              {movie.trending && (
                <span className="rounded-md bg-primary px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary-foreground">
                  Trending
                </span>
              )}
              {movie.release_year >= 2024 && movie.status === 'released' && (
                <span className="rounded-md bg-green-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                  New
                </span>
              )}
            </div>
          )}

          {/* Rating */}
          <div className="absolute right-2 top-2 flex items-center gap-1 rounded-md bg-background/80 px-2 py-0.5 backdrop-blur-sm">
            <Star className="h-3 w-3 fill-primary text-primary" />
            <span className="text-base font-semibold text-foreground">
              {movie.rating > 0 ? movie.rating.toFixed(1) : '-'}
            </span>
          </div>

          {/* Hover overlay */}
          <div className="absolute inset-0 flex flex-col justify-end p-3 opacity-0 transition-all duration-300 group-hover:opacity-100">
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1 rounded-lg bg-primary px-2 py-1.5 text-base font-semibold text-primary-foreground">
                <Play className="h-3 w-3 fill-current" />
                Trailer
              </span>
              <span className="flex items-center gap-1 rounded-lg bg-secondary/90 px-2 py-1.5 text-base font-semibold text-foreground backdrop-blur-sm">
                <Info className="h-3 w-3" />
                Details
              </span>
            </div>
          </div>
        </div>

        {/* Info */}
        <div className="p-3">
          <h3 className="truncate text-base font-semibold text-foreground">
            {movie.title}
          </h3>
          <div className="mt-1 flex items-center gap-2 text-base text-muted-foreground">
            <span>{movie.release_year || 'TBA'}</span>
            <span className="text-border">•</span>
            <span className="truncate">{movie.genres.slice(0, 2).join(', ')}</span>
          </div>
        </div>
      </a>

      {/* Watchlist button */}
      <button
        onClick={(e) => {
          e.preventDefault();
          toggle(movie.id);
        }}
        className={cn(
          'absolute right-2 bottom-2 z-10 flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-sm transition-all',
          inWatchlist
            ? 'bg-primary text-primary-foreground'
            : 'bg-background/80 text-foreground opacity-0 group-hover:opacity-100',
        )}
        aria-label={inWatchlist ? 'Remove from watchlist' : 'Add to watchlist'}
      >
        <Heart className={cn('h-4 w-4', inWatchlist && 'fill-current')} />
      </button>
    </div>
  );
}
