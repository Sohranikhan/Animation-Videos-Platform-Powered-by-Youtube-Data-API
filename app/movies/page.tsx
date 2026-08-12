import type { Metadata } from 'next';
import { MoviesBrowser } from '@/components/movie/MoviesBrowser';
import { Suspense } from 'react';

export const metadata: Metadata = {
  title: 'Browse Animation Movies',
  description:
    'Discover animated movies from every era and genre. Filter by year, rating, language, and studio to find your next favorite animated film.',
};

export default function MoviesPage() {
  return (
    <div className="pt-16">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="mb-6 font-display text-3xl font-bold text-foreground">
          Browse Animation Movies
        </h1>
        <Suspense fallback={<div className="py-8 text-muted-foreground">Loading filters...</div>}>
          <MoviesBrowser />
        </Suspense>
      </div>
    </div>
  );
}
