import Image from 'next/image';
import Link from 'next/link';
import { Star, Calendar, Clock, Play, Info } from 'lucide-react';
import {
  getFeaturedMovie,
  getMoviesBySection,
} from '@/lib/movies';
import { MovieRow } from '@/components/movie/MovieRow';
import { HeroSkeleton } from '@/components/movie/Skeletons';
import type { Movie } from '@/lib/types';

export const dynamic = 'force-dynamic';

async function Hero({ movie }: { movie: Movie | null }) {
  if (!movie) return <HeroSkeleton />;

  return (
    <section className="relative h-[80vh] min-h-[560px] w-full overflow-hidden">
      {/* Backdrop */}
      <div className="absolute inset-0">
        <Image
          src={movie.backdrop_path}
          alt={`${movie.title} backdrop`}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 cinematic-gradient" />
        <div className="absolute inset-0 hero-gradient-left" />
      </div>

      {/* Content */}
      <div className="relative z-10 mx-auto flex h-full max-w-7xl items-end px-4 pb-12 sm:px-6 lg:px-8 lg:pb-16">
        <div className="flex w-full flex-col gap-6 md:flex-row md:items-center justify-between">

          {/* Info */}
          <div className="max-w-2xl animate-slide-up">
            <div className="mb-3 flex items-center gap-2">
              <span className="rounded-md bg-primary px-2.5 py-1 text-sm font-bold uppercase tracking-wide text-primary-foreground">
                Featured
              </span>
              {movie.trending && (
                <span className="rounded-md bg-green-600 px-2.5 py-1 text-sm font-bold uppercase tracking-wide text-white">
                  Trending
                </span>
              )}
            </div>

            <h1 className="font-display text-3xl font-bold leading-tight text-foreground sm:text-4xl lg:text-5xl">
              {movie.title}
            </h1>

            {movie.tagline && (
              <p className="mt-2 text-base italic text-muted-foreground">
                {movie.tagline}
              </p>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-4 text-base text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Star className="h-4 w-4 fill-primary text-primary" />
                <span className="font-semibold text-foreground">
                  {movie.rating > 0 ? movie.rating.toFixed(1) : '-'}
                </span>
              </span>
              <span className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4" />
                {movie.release_year}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="h-4 w-4" />
                {movie.runtime} min
              </span>
              <span className="text-foreground/80">
                {movie.genres.join(', ')}
              </span>
            </div>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground line-clamp-3">
              {movie.overview}
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href={`/movie/${movie.slug}`}
                className="flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-base font-semibold text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/20"
              >
                <Play className="h-4 w-4 fill-current" />
                Watch Trailer
              </Link>
              <Link
                href={`/movie/${movie.slug}`}
                className="flex items-center gap-2 rounded-lg glass px-6 py-3 text-base font-semibold text-foreground transition-all hover:bg-secondary"
              >
                <Info className="h-4 w-4" />
                View Details
              </Link>
            </div>
          </div>
                    <div className="hidden shrink-0 md:block">
            <div className="relative h-72 w-72 overflow-hidden rounded-xl card-shadow lg:h-80 lg:w-80">
              <Image
                src={movie.poster_path}
                alt={`${movie.title} poster`}
                fill
                sizes="224px"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default async function HomePage() {
  const [featured, trending, popular, latest, upcoming, award] =
    await Promise.all([
      getFeaturedMovie(),
      getMoviesBySection('trending'),
      getMoviesBySection('popular'),
      getMoviesBySection('latest'),
      getMoviesBySection('upcoming'),
      getMoviesBySection('award'),
    ]);

        
  return (
    <div className="pt-16">
      <Hero movie={featured} />

      <div className="space-y-2 py-8">
        <MovieRow
          title="Trending Animation Movies"
          description="The animated films everyone is talking about right now"
          href="/movies?sort=popularity"
          movies={trending}
        />
        <MovieRow
          title="Popular Animation Movies"
          description="Most-watched animated films across all genres"
          href="/movies?sort=popularity"
          movies={popular}
        />
        <MovieRow
          title="Latest Animation Movies"
          description="Fresh releases from the world of animation"
          href="/movies?sort=newest"
          movies={latest}
        />
        <MovieRow
          title="Upcoming Movies"
          description="Animated films coming soon to theaters"
          href="/movies?sort=newest"
          movies={upcoming}
        />
        <MovieRow
          title="Award-Winning Animation"
          description="Critically acclaimed films recognized by the industry"
          href="/movies"
          movies={award}
        />
        {/* <MovieRow
          title="Family Animation"
          description="Perfect picks for family movie night"
          href="/movies"
          movies={family}
        /> */}
        {/* <MovieRow
          title="Animated Classics"
          description="Timeless films that defined the medium"
          href="/movies"
          movies={classics}
        /> */}
        {/* <MovieRow
          title="Recommended For You"
          description="Top-rated picks you might love"
          href="/movies?sort=rating"
          movies={recommended}
        /> */}

        {/* Collections */}
        {/* <section className="py-8">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-4 flex items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold text-foreground sm:text-2xl">
                  Curated Collections
                </h2>
                <p className="mt-1 text-base text-muted-foreground">
                  Hand-picked selections for every mood
                </p>
              </div>
              <Link
                href="/collections"
                className="flex items-center gap-1 text-base font-medium text-primary hover:text-primary/80"
              >
                View All
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {collections.slice(0, 6).map((col) => (
                <CollectionCard key={col.id} collection={col} />
              ))}
            </div>
          </div>
        </section> */}
      </div>
    </div>
  );
}
