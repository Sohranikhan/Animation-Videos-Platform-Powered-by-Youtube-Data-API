import type { Metadata } from 'next';
import { SearchPage } from '@/components/search/SearchPage';

export const metadata: Metadata = {
  title: 'Search Animation Movies',
  description:
    'Search for animated movies by title, studio, director, or keyword. Find your next favorite animated film.',
};

export default function Page() {
  return (
    <div className="pt-16">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <SearchPage />
      </div>
    </div>
  );
}
