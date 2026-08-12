'use client';

import { useState, useEffect } from 'react';
import { getMovies } from '@/lib/movies';
import type { Movie } from '@/lib/types';

export function useWatchlistMovies(ids: string[]) {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    if (ids.length === 0) {
      setMovies([]);
      setLoading(false);
      return;
    }
    (async () => {
      setLoading(true);
      const { movies: all } = await getMovies({}, 1, 200);
      if (cancelled) return;
      const ordered = ids
        .map((id) => all.find((m) => m.id === id))
        .filter(Boolean) as Movie[];
      setMovies(ordered);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [ids]);

  return { movies, loading };
}
