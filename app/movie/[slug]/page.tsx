import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import {
  Star,
  Calendar,
  Clock,
  Globe,
  Building2,
  Film,
  Users,
  ArrowLeft,
  ChevronRight,
} from 'lucide-react';
import { getMovieBySlug, getSimilarMovies } from '@/lib/movies';
import { MovieRow } from '@/components/movie/MovieRow';
import { TrailerButton, WatchlistButton, ShareButton } from '@/components/movie/ActionButtons';
import type { Movie } from '@/lib/types';

export const revalidate = 3600;

interface PageProps {
  params: { slug: string };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const movie = await getMovieBySlug(params.slug);
  if (!movie) {
    return { title: 'Movie Not Found' };
  }
  return {
    title: `${movie.title} - Trailer, Cast, Story & Details`,
    description: `Discover ${movie.title}, including its story, cast, release information, animation studio, and official trailer.`,
    openGraph: {
      type: 'video.movie',
      title: `${movie.title} | SohraniPlay`,
      description: movie.overview.slice(0, 160),
      images: [{ url: movie.backdrop_path }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${movie.title} | SohraniPlay`,
      description: movie.overview.slice(0, 160),
      images: [{ url: movie.backdrop_path }],
    },
  };
}

function MovieJsonLd({ movie }: { movie: Movie }) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Movie',
    name: movie.title,
    description: movie.overview,
    image: movie.backdrop_path,
    datePublished: movie.release_date,
    duration: `PT${movie.runtime}M`,
    director: { '@type': 'Person', name: movie.director },
    genre: movie.genres.join(', '),
    aggregateRating: movie.rating > 0
      ? {
          '@type': 'AggregateRating',
          ratingValue: movie.rating,
          ratingCount: movie.vote_count,
        }
      : undefined,
    actor: movie.cast_members.map((c) => ({
      '@type': 'Person',
      name: c.name,
    })),
    trailer: {
      '@type': 'VideoObject',
      name: movie.youtube_title,
      thumbnailUrl: movie.youtube_thumbnail,
      contentUrl: `https://www.youtube.com/watch?v=${movie.youtube_video_id}`,
      embedUrl: `https://www.youtube.com/embed/${movie.youtube_video_id}`,
    },
  };
  

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}

export default async function MovieDetailPage({ params }: PageProps) {
  const movie = await getMovieBySlug(params.slug);
  if (!movie) notFound();
  console.log(movie);
  

  const similar = await getSimilarMovies(movie);  

  return (
    <div className="pt-16">
      <MovieJsonLd movie={movie} />

      {/* Breadcrumbs */}
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        <nav className="flex items-center gap-2 text-base text-muted-foreground">
          <a href="/" className="hover:text-foreground">Home</a>
          <ChevronRight className="h-3 w-3" />
          <a href="/movies" className="hover:text-foreground">Movies</a>
          <ChevronRight className="h-3 w-3" />
          <span className="truncate text-foreground">{movie.title}</span>
        </nav>
      </div>

      {/* Backdrop header */}
      <section className="relative mt-4 h-[50vh] min-h-[480px] w-full overflow-hidden">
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
        </div>
      </section>

      {/* Main content */}
      <div className="relative z-10 mx-auto -mt-96 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row">
          {/* Poster */}
          <div className="shrink-0">
            <div className="relative h-72 w-48 overflow-hidden rounded-xl card-shadow md:h-96 md:w-64">
              <Image
                src={movie.poster_path}
                alt={`${movie.title} poster`}
                fill
                sizes="256px"
                className="object-cover"
              />
            </div>
          </div>

          {/* Info */}
          <div className="flex-1 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {movie.trending && (
                <span className="rounded-md bg-primary px-2.5 py-1 text-base font-bold uppercase text-primary-foreground">
                  Trending
                </span>
              )}
              {movie.award_winning && (
                <span className="rounded-md bg-green-600 px-2.5 py-1 text-sm font-bold uppercase text-white">
                  Award-Winning
                </span>
              )}
              {movie.classic && (
                <span className="rounded-md bg-amber-600 px-2.5 py-1 text-sm font-bold uppercase text-white">
                  Classic
                </span>
              )}
              {movie.age_rating && (
                <span className="rounded-md bg-secondary px-2.5 py-1 text-sm font-bold text-foreground">
                  {movie.age_rating}
                </span>
              )}
            </div>

            <h1 className="font-display text-3xl font-bold text-foreground sm:text-4xl lg:text-5xl">
              {movie.title}
            </h1>

            {movie.tagline && (
              <p className="text-base italic text-muted-foreground">
                {movie.tagline}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-4 text-base text-muted-foreground">
              {movie.rating > 0 && (
                <span className="flex items-center gap-1.5">
                  <Star className="h-4 w-4 fill-primary text-primary" />
                  <span className="font-semibold text-foreground">
                    {movie.rating.toFixed(1)}
                  </span>
                  <span className="text-muted-foreground/60">
                    ({movie.vote_count.toLocaleString()})
                  </span>
                </span>
              )}
              <span className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4" />
                {movie.release_date}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="h-4 w-4" />
                {movie.runtime} min
              </span>
              <span className="flex items-center gap-1.5">
                <Globe className="h-4 w-4" />
                {movie.language.toUpperCase()}
              </span>
            </div>

            {/* Genres */}
            <div className="flex flex-wrap gap-2">
              {movie.genres.map((genre) => (
                <a
                  key={genre}
                  href={`/genre/${genre.toLowerCase().replace(/\s+/g, '-')}`}
                  className="rounded-lg bg-secondary px-3 py-1.5 text-base font-medium text-foreground transition-colors hover:bg-primary/10 hover:text-primary"
                >
                  {genre}
                </a>
              ))}
            </div>

            {/* Action buttons */}
            <div className="flex flex-wrap gap-3 pt-2">
              <TrailerButton movie={movie} />
              <WatchlistButton movie={movie} />
              <ShareButton title={movie.title} />
            </div>
          </div>
        </div>

{/* Overview */}
<section className="mt-10">
  <h2 className="mb-3 font-display text-xl font-bold text-foreground">
    Overview
  </h2>
  <div className="max-w-3xl text-base leading-relaxed text-muted-foreground whitespace-pre-line">
    {movie.overview
      ?.replace(/\\n/g, '\n')           // turn literal \n into real newlines
      .replace(/\\'/g, "'")             // clean escaped quotes
      .replace(/\\\+/g, '')             // remove leftover +
      .replace(/"\s*\+\s*'/g, '')       // remove " + '
      .replace(/'\s*\+\s*"/g, '')       // remove ' + "
      .replace(/^\s*['"]|['"]\s*$/g, '') // trim leftover quotes
      .trim()}
  </div>
</section>

        {/* Trailer */}
        {movie.youtube_video_id && (
          <section className="mt-10">
            <h2 className="mb-3 font-display text-xl font-bold text-foreground">
              Official Trailer
            </h2>
            <div className="relative aspect-video max-w-4xl overflow-hidden rounded-xl bg-black card-shadow">
              <iframe
                src={`https://www.youtube.com/embed/${movie.youtube_video_id}?rel=0`}
                title={movie.youtube_title}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            <p className="mt-2 text-base text-muted-foreground">
              Official Trailer - Video embedded from YouTube via{' '}
              {movie.youtube_channel}
            </p>
          </section>
        )}

        {/* Movie information */}
        <section className="mt-10">
          <h2 className="mb-4 font-display text-xl font-bold text-foreground">
            Movie Information
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <InfoItem icon={<Calendar className="h-4 w-4" />} label="Release Date" value={movie.release_date} />
            <InfoItem icon={<Clock className="h-4 w-4" />} label="Runtime" value={`${movie.runtime} minutes`} />
            <InfoItem icon={<Film className="h-4 w-4" />} label="Genres" value={movie.genres.join(', ')} />
            <InfoItem icon={<Globe className="h-4 w-4" />} label="Language" value={movie.language.toUpperCase()} />
            <InfoItem icon={<Building2 className="h-4 w-4" />} label="Studio" value={movie.studio} />
            <InfoItem icon={<Globe className="h-4 w-4" />} label="Country" value={movie.country} />
            <InfoItem icon={<Users className="h-4 w-4" />} label="Director" value={movie.director} />
            <InfoItem icon={<Users className="h-4 w-4" />} label="Writers" value={movie.writers.join(', ')} />
            <InfoItem icon={<Building2 className="h-4 w-4" />} label="Animation Studio" value={movie.studio} />
          </div>
        </section>

        {/* Cast */}
        {movie.cast_members.length > 0 && (
          <section className="mt-10">
            <h2 className="mb-4 font-display text-xl font-bold text-foreground">
              Cast
            </h2>
            <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2">
              {movie.cast_members.map((member, i) => (
                <div
                  key={i}
                  className="w-36 shrink-0 overflow-hidden rounded-xl bg-card card-shadow"
                >
                  <div className="relative aspect-square overflow-hidden bg-secondary">
                    {member.photo ? (
                      <Image
                        src={member.photo}
                        alt={member.name}
                        fill
                        sizes="144px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <Users className="h-10 w-10 text-muted-foreground/40" />
                      </div>
                    )}
                  </div>
                  <div className="p-3">
                    <p className="truncate text-base font-semibold text-foreground">
                      {member.name}
                    </p>
                    <p className="truncate text-base text-muted-foreground">
                      {member.character}
                    </p>
                    {member.role === 'voice' && (
                      <span className="mt-1 inline-block rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium text-primary">
                        Voice Actor
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Similar movies */}
      {similar.length > 0 && (
        <div className="mt-12">
          <MovieRow
            title="Similar Movies"
            description="If you enjoyed this film, you might also like these"
            href="/movies"
            movies={similar}
          />
        </div>
      )}

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <a
          href="/movies"
          className="inline-flex items-center gap-2 text-base font-medium text-primary hover:text-primary/80"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Movies
        </a>
      </div>
    </div>
  );
}

function InfoItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl bg-card p-4">
      <div className="mb-1.5 flex items-center gap-2 text-base text-muted-foreground">
        {icon}
        {label}
      </div>
      <p className="text-base font-medium text-foreground">{value || '-'}</p>
    </div>
  );
}
