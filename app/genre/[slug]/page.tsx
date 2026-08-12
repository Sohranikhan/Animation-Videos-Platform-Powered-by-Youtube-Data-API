import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getMoviesByGenre } from '@/lib/movies';
import { MovieCard } from '@/components/movie/MovieCard';

export const revalidate = 3600;

interface PageProps {
  params: { slug: string };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const genreName = params.slug
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
  return {
    title: `${genreName} Animation Movies`,
    description: `Browse the best ${genreName.toLowerCase()} animated movies, ranked by rating.`,
  };
}

export default async function GenreDetailPage({ params }: PageProps) {
  const { movies, total, genreName } = await getMoviesByGenre(params.slug, 1, 48);

  if (movies.length === 0) {
    notFound();
  }

  return (
    <div className="pt-16">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-bold text-foreground sm:text-4xl">
          {genreName} Movies
        </h1>
        <p className="mt-2 text-muted-foreground">
          {total} {genreName.toLowerCase()} animated film{total !== 1 ? 's' : ''}
        </p>

        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {movies.map((movie, i) => (
            <MovieCard key={movie.id} movie={movie} priority={i < 6} />
          ))}
        </div>
      </div>
    </div>
  );
}
