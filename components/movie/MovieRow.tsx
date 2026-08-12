'use client';

import Link from 'next/link';
import { useRef } from 'react';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import type { Movie } from '@/lib/types';
import { MovieCard } from './MovieCard';
import { MovieRowSkeleton } from './Skeletons';

interface MovieRowProps {
  title: string;
  description?: string;
  href?: string;
  movies: Movie[];
  loading?: boolean;
}

export function MovieRow({ title, description, href, movies, loading }: MovieRowProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: 'left' | 'right') => {
    if (!scrollRef.current) return;
    const amount = scrollRef.current.clientWidth * 0.8;
    scrollRef.current.scrollBy({
      left: dir === 'left' ? -amount : amount,
      behavior: 'smooth',
    });
  };

  return (
    <section className="py-6">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-foreground sm:text-2xl">
              {title}
            </h2>
            {description && (
              <p className="mt-1 w-full max-w-[70%] text-base text-muted-foreground">{description}</p>
            )}
          </div>
          <div className="w-[30%] flex items-center gap-2 justify-end">
            {href && (
              <a
                href={href}
                className="flex items-center gap-1 text-base font-medium text-primary transition-colors hover:text-primary/80"
              >
                View All
                <ChevronRight className="h-4 w-4" />
              </a>
            )}
            <div className="hidden gap-1 sm:flex">
              <button
                onClick={() => scroll('left')}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary text-muted-foreground transition-colors hover:text-foreground"
                aria-label="Scroll left"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => scroll('right')}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary text-muted-foreground transition-colors hover:text-foreground"
                aria-label="Scroll right"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {loading ? (
          <MovieRowSkeleton />
        ) : movies.length === 0 ? (
          <p className="py-8 text-center text-base text-muted-foreground">
            No movies found.
          </p>
        ) : (
          <div
            ref={scrollRef}
            className="flex gap-4 overflow-x-auto scrollbar-hide pb-2"
          >
            {movies.map((movie, i) => (
              <MovieCard
                key={movie.id}
                movie={movie}
                priority={i < 4}
                className="w-[150px] sm:w-[170px] md:w-[180px]"
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
