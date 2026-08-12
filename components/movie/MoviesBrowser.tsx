'use client';

import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { getMovies } from '@/lib/movies';
import type { Movie } from '@/lib/types';
import { MovieFilters } from '@/components/filters/MovieFilters';
import { MovieCard } from '@/components/movie/MovieCard';
import { MovieGridSkeleton } from '@/components/movie/Skeletons';

export function MoviesBrowser() {
  const searchParams = useSearchParams();
  const [movies, setMovies] = useState<Movie[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  const fetchMovies = useCallback(
    async (pageNum: number, replace = false) => {
      setLoading(true);
      const genres = searchParams.get('genres')?.split(',').filter(Boolean) || [];
      const result = await getMovies(
        {
          genres,
          yearMin: searchParams.get('yearMin') ? parseInt(searchParams.get('yearMin')!) : undefined,
          yearMax: searchParams.get('yearMax') ? parseInt(searchParams.get('yearMax')!) : undefined,
          ratingMin: searchParams.get('ratingMin') ? parseFloat(searchParams.get('ratingMin')!) : undefined,
          language: searchParams.get('language') || undefined,
          sortBy: (searchParams.get('sort') as 'popularity' | 'rating' | 'newest' | 'oldest' | 'title') || undefined,
        },
        pageNum,
        24,
      );
      setMovies((prev) => (replace ? result.movies : [...prev, ...result.movies]));
      setTotal(result.total);
      setHasMore(result.movies.length === 24);
      setLoading(false);
    },
    [searchParams],
  );

  useEffect(() => {
    setPage(1);
    fetchMovies(1, true);
  }, [fetchMovies]);

  const loadMore = () => {
    const next = page + 1;
    setPage(next);
    fetchMovies(next);
  };

  return (
    <div>
      <MovieFilters onApply={() => {}} />

      <div className="mb-4 flex items-center justify-between">
        <p className="text-base text-muted-foreground">
          {loading && movies.length === 0
            ? 'Loading...'
            : `${total} movie${total !== 1 ? 's' : ''} found`}
        </p>
      </div>

      {loading && movies.length === 0 ? (
        <MovieGridSkeleton count={12} />
      ) : movies.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <p className="text-lg font-semibold text-foreground">No movies found</p>
          <p className="mt-2 text-base text-muted-foreground">
            Try adjusting your filters to discover more animated films.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {movies.map((movie, i) => (
              <MovieCard key={movie.id} movie={movie} priority={i < 6} />
            ))}
          </div>

          {hasMore && (
            <div className="mt-8 flex justify-center">
              <button
                onClick={loadMore}
                disabled={loading}
                className="rounded-lg bg-primary px-6 py-3 text-base font-semibold text-primary-foreground transition-all hover:bg-primary/90 disabled:opacity-50"
              >
                {loading ? 'Loading...' : 'Load More'}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
