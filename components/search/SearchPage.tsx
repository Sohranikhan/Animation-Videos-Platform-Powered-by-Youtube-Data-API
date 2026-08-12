'use client';

import { useState, useEffect, useCallback } from 'react';
import { Search, X } from 'lucide-react';
import type { Movie } from '@/lib/types';
import { searchMovies } from '@/lib/movies';
import { MovieCard } from '@/components/movie/MovieCard';
import { MovieGridSkeleton } from '@/components/movie/Skeletons';

export function SearchPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const doSearch = useCallback(async (q: string) => {
    if (!q.trim()) {
      setResults([]);
      setSearched(false);
      return;
    }
    setLoading(true);
    setSearched(true);
    const data = await searchMovies(q, 48);
    setResults(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => doSearch(query), 350);
    return () => clearTimeout(timer);
  }, [query, doSearch]);

  return (
    <div>
      <h1 className="font-display text-3xl font-bold text-foreground sm:text-4xl">
        Search Movies
      </h1>
      <p className="mt-2 text-muted-foreground">
        Find animated movies by title, studio, director, or keyword
      </p>

      <div className="relative mt-6 max-w-2xl">
        <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for animated movies..."
          autoFocus
          className="w-full rounded-xl border border-border bg-card py-3.5 pl-12 pr-12 text-base text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
        {query && (
          <button
            onClick={() => setQuery('')}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            aria-label="Clear search"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <div className="mt-8">
        {loading ? (
          <MovieGridSkeleton count={6} />
        ) : searched ? (
          results.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <p className="text-lg font-semibold text-foreground">
                No movies found for &ldquo;{query}&rdquo;
              </p>
              <p className="mt-2 text-base text-muted-foreground">
                Try a different search term or browse all movies.
              </p>
            </div>
          ) : (
            <>
              <p className="mb-4 text-base text-muted-foreground">
                {results.length} result{results.length !== 1 ? 's' : ''} for &ldquo;{query}&rdquo;
              </p>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                {results.map((movie, i) => (
                  <MovieCard key={movie.id} movie={movie} priority={i < 6} />
                ))}
              </div>
            </>
          )
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Search className="h-12 w-12 text-muted-foreground/40" />
            <p className="mt-4 text-base text-muted-foreground">
              Start typing to search for animated movies
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
