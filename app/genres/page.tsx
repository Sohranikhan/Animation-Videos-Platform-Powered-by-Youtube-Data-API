import type { Metadata } from 'next';
import Link from 'next/link';
import { Film } from 'lucide-react';
import { getGenres } from '@/lib/movies';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Browse Animation Genres',
  description:
    'Explore animated movies by genre - action, comedy, drama, fantasy, sci-fi, family, and more.',
};

const GENRE_DESCRIPTIONS: Record<string, string> = {
  Action: 'High-energy animated films with thrilling sequences and heroic adventures.',
  Adventure: 'Epic journeys and daring quests across fantastical worlds.',
  Animation: 'The full spectrum of animated filmmaking, from hand-drawn to CGI.',
  Comedy: 'Laugh-out-loud animated features full of wit and charm.',
  Drama: 'Emotionally rich stories that explore the human experience through animation.',
  Family: 'Delightful films the whole family can enjoy together.',
  Fantasy: 'Sweeping tales of magic, mythical creatures, and boundless imagination.',
  Musical: 'Animated features where song and dance tell the story.',
  Romance: 'Heartwarming animated love stories that transcend dimensions.',
  'Sci-Fi': 'Futuristic and science-driven animated adventures.',
};

export default async function GenresPage() {
  const genres = await getGenres();

  return (
    <div className="pt-16">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-bold text-foreground sm:text-4xl">
          Browse by Genre
        </h1>
        <p className="mt-2 text-muted-foreground">
          Discover animated films across every genre
        </p>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {genres.map((genre) => (
            <a
              key={genre.slug}
              href={`/genre/${genre.slug}`}
              className="group relative overflow-hidden rounded-xl bg-card card-shadow p-6 transition-all duration-300 hover:scale-[1.02] hover:glow-primary"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="font-display text-xl font-bold text-foreground">
                    {genre.name}
                  </h2>
                  <p className="mt-2 text-base text-muted-foreground line-clamp-2">
                    {GENRE_DESCRIPTIONS[genre.name] ||
                      `Explore the best ${genre.name.toLowerCase()} animation.`}
                  </p>
                  <div className="mt-4 flex items-center gap-1.5 text-base font-medium text-primary">
                    <Film className="h-4 w-4" />
                    {genre.movie_count} movie{genre.movie_count !== 1 ? 's' : ''}
                  </div>
                </div>
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <Film className="h-6 w-6" />
                </div>
              </div>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
