'use client';

import Link from 'next/link';
import { Heart, Trash2, Film } from 'lucide-react';
import { useWatchlist } from '@/components/layout/WatchlistProvider';
import { MovieCard } from '@/components/movie/MovieCard';
import { useWatchlistMovies } from '@/hooks/use-watchlist-movies';

export function WatchlistPage() {
  const { ids, clear } = useWatchlist();
  const { movies, loading } = useWatchlistMovies(ids);

  return (
    <div className="pt-16">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="flex items-center gap-2 font-display text-3xl font-bold text-foreground sm:text-4xl">
              <Heart className="h-7 w-7 fill-primary text-primary" />
              My Watchlist
            </h1>
            <p className="mt-2 text-muted-foreground">
              {movies.length} saved movie{movies.length !== 1 ? 's' : ''}
            </p>
          </div>
          {movies.length > 0 && (
            <button
              onClick={clear}
              className="flex items-center gap-2 rounded-lg bg-secondary px-4 py-2 text-base font-medium text-muted-foreground transition-colors hover:text-destructive"
            >
              <Trash2 className="h-4 w-4" />
              Clear All
            </button>
          )}
        </div>

        {loading ? (
          <div className="py-20 text-center text-muted-foreground">Loading your watchlist...</div>
        ) : movies.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-secondary">
              <Film className="h-10 w-10 text-muted-foreground/40" />
            </div>
            <p className="mt-6 text-lg font-semibold text-foreground">
              Your watchlist is empty
            </p>
            <p className="mt-2 max-w-md text-base text-muted-foreground">
              Browse movies and tap the heart icon to save them here for later.
            </p>
            <Link
              href="/movies"
              className="mt-6 rounded-lg bg-primary px-6 py-3 text-base font-semibold text-primary-foreground transition-all hover:bg-primary/90"
            >
              Browse Movies
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {movies.map((movie, i) => (
              <MovieCard key={movie.id} movie={movie} priority={i < 6} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
