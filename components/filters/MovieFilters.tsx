'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Filter, X, SlidersHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FilterState {
  genres: string[];
  yearMin: number | null;
  yearMax: number | null;
  ratingMin: number | null;
  language: string | null;
  sortBy: string;
}

const ALL_GENRES = [
  'Action', 'Adventure', 'Animation', 'Comedy', 'Drama', 'Family',
  'Fantasy', 'Musical', 'Romance', 'Sci-Fi',
];

const LANGUAGES = [
  { value: 'en', label: 'English' },
  { value: 'ja', label: 'Japanese' },
];

const SORT_OPTIONS = [
  { value: 'popularity', label: 'Most Popular' },
  { value: 'rating', label: 'Highest Rated' },
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'title', label: 'A-Z' },
];

export function MovieFilters({
  onApply,
}: {
  onApply: (filters: FilterState) => void;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    genres: [],
    yearMin: null,
    yearMax: null,
    ratingMin: null,
    language: null,
    sortBy: 'popularity',
  });

  useEffect(() => {
    const sort = searchParams.get('sort') || 'popularity';
    const genres = searchParams.get('genres')?.split(',').filter(Boolean) || [];
    const ratingMin = searchParams.get('ratingMin');
    const yearMin = searchParams.get('yearMin');
    const yearMax = searchParams.get('yearMax');
    const language = searchParams.get('language');
    setFilters({
      genres,
      yearMin: yearMin ? parseInt(yearMin) : null,
      yearMax: yearMax ? parseInt(yearMax) : null,
      ratingMin: ratingMin ? parseFloat(ratingMin) : null,
      language: language || null,
      sortBy: sort,
    });
  }, [searchParams]);

  const updateUrl = useCallback(
    (next: FilterState) => {
      const params = new URLSearchParams();
      if (next.sortBy && next.sortBy !== 'popularity') params.set('sort', next.sortBy);
      if (next.genres.length) params.set('genres', next.genres.join(','));
      if (next.ratingMin) params.set('ratingMin', String(next.ratingMin));
      if (next.yearMin) params.set('yearMin', String(next.yearMin));
      if (next.yearMax) params.set('yearMax', String(next.yearMax));
      if (next.language) params.set('language', next.language);
      const qs = params.toString();
      router.push(`/movies${qs ? `?${qs}` : ''}`);
      onApply(next);
    },
    [router, onApply],
  );

  const toggleGenre = (genre: string) => {
    const next = {
      ...filters,
      genres: filters.genres.includes(genre)
        ? filters.genres.filter((g) => g !== genre)
        : [...filters.genres, genre],
    };
    setFilters(next);
    updateUrl(next);
  };

  const removeFilter = (key: keyof FilterState, value?: string) => {
    let next: FilterState;
    if (key === 'genres' && value) {
      next = { ...filters, genres: filters.genres.filter((g) => g !== value) };
    } else {
      next = { ...filters, [key]: null };
    }
    setFilters(next);
    updateUrl(next);
  };

  const activeChips: { key: keyof FilterState; value: string; label: string }[] = [];
  filters.genres.forEach((g) =>
    activeChips.push({ key: 'genres', value: g, label: g }),
  );
  if (filters.ratingMin)
    activeChips.push({ key: 'ratingMin', value: '', label: `Rating ${filters.ratingMin}+` });
  if (filters.yearMin || filters.yearMax)
    activeChips.push({
      key: 'yearMin',
      value: '',
      label: `${filters.yearMin || '1990'}–${filters.yearMax || '2027'}`,
    });
  if (filters.language) {
    const lang = LANGUAGES.find((l) => l.value === filters.language);
    activeChips.push({ key: 'language', value: '', label: lang?.label || filters.language });
  }

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between gap-4">
        <button
          onClick={() => setOpen(!open)}
          className="flex items-center gap-2 rounded-lg glass px-4 py-2.5 text-base font-semibold text-foreground transition-all hover:bg-secondary"
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filters
          {activeChips.length > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-bold text-primary-foreground">
              {activeChips.length}
            </span>
          )}
        </button>

        <select
          value={filters.sortBy}
          onChange={(e) => {
            const next = { ...filters, sortBy: e.target.value };
            setFilters(next);
            updateUrl(next);
          }}
          className="rounded-lg border border-border bg-card px-3 py-2.5 text-base text-foreground"
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Active filter chips */}
      {activeChips.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {activeChips.map((chip, i) => (
            <button
              key={i}
              onClick={() => removeFilter(chip.key, chip.value)}
              className="flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-base font-medium text-primary transition-colors hover:bg-primary/20"
            >
              {chip.label}
              <X className="h-3 w-3" />
            </button>
          ))}
        </div>
      )}

      {/* Filter panel */}
      {open && (
        <div className="mt-4 space-y-6 rounded-xl glass p-5 animate-fade-in">
          {/* Genres */}
          <div>
            <h3 className="mb-3 text-base font-semibold text-foreground">Genres</h3>
            <div className="flex flex-wrap gap-2">
              {ALL_GENRES.map((genre) => (
                <button
                  key={genre}
                  onClick={() => toggleGenre(genre)}
                  className={cn(
                    'rounded-lg px-3 py-1.5 text-base font-medium transition-colors',
                    filters.genres.includes(genre)
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-secondary text-muted-foreground hover:text-foreground',
                  )}
                >
                  {genre}
                </button>
              ))}
            </div>
          </div>

          {/* Year range */}
          <div>
            <h3 className="mb-3 text-base font-semibold text-foreground">Release Year</h3>
            <div className="flex items-center gap-3">
              <input
                type="number"
                placeholder="From"
                min="1930"
                max="2030"
                value={filters.yearMin ?? ''}
                onChange={(e) => {
                  const next = { ...filters, yearMin: e.target.value ? parseInt(e.target.value) : null };
                  setFilters(next);
                }}
                onBlur={() => updateUrl(filters)}
                className="w-24 rounded-lg border border-border bg-card px-3 py-2 text-base text-foreground"
              />
              <span className="text-muted-foreground">to</span>
              <input
                type="number"
                placeholder="To"
                min="1930"
                max="2030"
                value={filters.yearMax ?? ''}
                onChange={(e) => {
                  const next = { ...filters, yearMax: e.target.value ? parseInt(e.target.value) : null };
                  setFilters(next);
                }}
                onBlur={() => updateUrl(filters)}
                className="w-24 rounded-lg border border-border bg-card px-3 py-2 text-base text-foreground"
              />
            </div>
          </div>

          {/* Rating */}
          <div>
            <h3 className="mb-3 text-base font-semibold text-foreground">Minimum Rating</h3>
            <div className="flex gap-2">
              {[7, 7.5, 8, 8.5].map((r) => (
                <button
                  key={r}
                  onClick={() => {
                    const next = { ...filters, ratingMin: filters.ratingMin === r ? null : r };
                    setFilters(next);
                    updateUrl(next);
                  }}
                  className={cn(
                    'rounded-lg px-3 py-1.5 text-base font-medium transition-colors',
                    filters.ratingMin === r
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-secondary text-muted-foreground hover:text-foreground',
                  )}
                >
                  {r}+
                </button>
              ))}
            </div>
          </div>

          {/* Language */}
          <div>
            <h3 className="mb-3 text-base font-semibold text-foreground">Language</h3>
            <div className="flex gap-2">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.value}
                  onClick={() => {
                    const next = { ...filters, language: filters.language === lang.value ? null : lang.value };
                    setFilters(next);
                    updateUrl(next);
                  }}
                  className={cn(
                    'rounded-lg px-3 py-1.5 text-base font-medium transition-colors',
                    filters.language === lang.value
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-secondary text-muted-foreground hover:text-foreground',
                  )}
                >
                  {lang.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
