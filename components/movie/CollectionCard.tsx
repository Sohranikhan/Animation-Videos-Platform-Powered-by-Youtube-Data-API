import Link from 'next/link';
import Image from 'next/image';
import { Film } from 'lucide-react';
import type { Collection } from '@/lib/types';

interface CollectionCardProps {
  collection: Collection;
}

export function CollectionCard({ collection }: CollectionCardProps) {
  return (
    <a
      href={`/collections/${collection.slug}`}
      className="group relative block overflow-hidden rounded-xl bg-card card-shadow transition-all duration-300 hover:scale-[1.02]"
    >
      <div className="relative h-44 overflow-hidden">
        {collection.cover_path ? (
          <Image
            src={collection.cover_path}
            alt={collection.title}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-secondary">
            <Film className="h-10 w-10 text-muted-foreground" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background/95 via-background/40 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-4">
          <h3 className="font-display text-lg font-bold text-foreground">
            {collection.title}
          </h3>
          <p className="mt-1 line-clamp-2 text-base text-muted-foreground">
            {collection.description}
          </p>
          <div className="mt-2 flex items-center gap-1 text-base font-medium text-primary">
            <Film className="h-3 w-3" />
            {collection.movie_ids.length} movies
          </div>
        </div>
      </div>
    </a>
  );
}
