'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Play, Star, Calendar } from 'lucide-react';
import type { Movie } from '@/lib/types';
import { TrailerModal } from '@/components/trailer/TrailerModal';

export function TrailersGrid({ movies }: { movies: Movie[] }) {
  const [active, setActive] = useState<Movie | null>(null);

  return (
    <>
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {movies.map((movie) => (
          <button
            key={movie.id}
            onClick={() => setActive(movie)}
            className="group relative overflow-hidden rounded-xl bg-card card-shadow text-left transition-all duration-300 hover:scale-[1.02]"
          >
            <div className="relative aspect-video overflow-hidden">
              <Image
                src={movie.youtube_thumbnail || movie.backdrop_path}
                alt={movie.title}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/95 via-background/20 to-transparent" />
              <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity group-hover:opacity-100">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/90 text-primary-foreground backdrop-blur-sm">
                  <Play className="h-6 w-6 fill-current" />
                </div>
              </div>
              <div className="absolute inset-x-0 bottom-0 p-4">
                <h3 className="font-display text-base font-bold text-foreground line-clamp-1">
                  {movie.title}
                </h3>
                <div className="mt-1 flex items-center gap-3 text-base text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Star className="h-3 w-3 fill-primary text-primary" />
                    {movie.rating > 0 ? movie.rating.toFixed(1) : '-'}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {movie.release_year}
                  </span>
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>

      <TrailerModal
        videoId={active?.youtube_video_id || ''}
        title={active?.title || ''}
        open={!!active}
        onClose={() => setActive(null)}
      />
    </>
  );
}
