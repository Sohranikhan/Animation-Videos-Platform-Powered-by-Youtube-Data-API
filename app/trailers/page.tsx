import type { Metadata } from 'next';
import { getTrailers } from '@/lib/movies';
import { TrailersGrid } from '@/components/trailer/TrailersGrid';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Animation Movie Trailers',
  description:
    'Watch official trailers for the latest and greatest animated movies. Browse all trailers in one place.',
};

export default async function TrailersPage() {
  const movies = await getTrailers(48);

  return (
    <div className="pt-16">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-bold text-foreground sm:text-4xl">
          Animation Movie Trailers
        </h1>
        <p className="mt-2 text-muted-foreground">
          Watch official trailers for animated films
        </p>
        <TrailersGrid movies={movies} />
      </div>
    </div>
  );
}
