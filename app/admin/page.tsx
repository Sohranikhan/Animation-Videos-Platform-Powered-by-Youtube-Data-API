'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Search,
  Plus,
  Trash2,
  Star,
  Film,
  TrendingUp,
  Award,
  Heart,
  Clapperboard,
  Youtube,
  Loader2,
  CheckCircle2,
  X,
  Pencil,
  Check,
  ChevronsUpDown,
} from 'lucide-react';

import { supabase } from '@/lib/supabase';
import {
  searchYouTube,
  getLatestMovies,
  getLatestTrailers,
} from '@/lib/youtube';
import { slugify, makeMovieId } from '@/lib/slugify';
import type { Movie, YouTubeSearchItem } from '@/lib/types';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { toast } from 'sonner';
import { Toaster } from '@/components/ui/sonner';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Checkbox } from '@/components/ui/checkbox';

type MovieRow = Movie;
type MovieInsert = Omit<Movie, 'created_at' | 'updated_at'>;

type LibrarySort = 'newest' | 'rating' | 'title' | 'year';

const STATUS_OPTIONS: { value: Movie['status']; label: string }[] = [
  { value: 'released', label: 'Released' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'rumored', label: 'Rumored' },
];

const FEATURE_FLAGS: {
  key: keyof Pick<Movie, 'featured' | 'trending' | 'award_winning' | 'family_friendly' | 'classic'>;
  label: string;
  icon: typeof Star;
}[] = [
  { key: 'featured', label: 'Featured', icon: Star },
  { key: 'trending', label: 'Trending', icon: TrendingUp },
  { key: 'award_winning', label: 'Award-winning', icon: Award },
  { key: 'family_friendly', label: 'Family friendly', icon: Heart },
  { key: 'classic', label: 'Classic', icon: Clapperboard },
];

const GENRES = [
  'Animation', 'Action', 'Adventure', 'Comedy', 'Drama', 'Family', 'Fantasy',
  'Horror', 'Mystery', 'Romance', 'Science Fiction', 'Thriller', 'Musical',
  'Documentary', 'Crime', 'History',
];

export default function AdminDashboardPage() {
  const [tab, setTab] = useState<'search' | 'latest-movies' | 'latest-trailers' | 'library'>('search');
  const [query, setQuery] = useState('');
  const [existingVideoIds, setExistingVideoIds] = useState<string[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [youtubeResults, setYoutubeResults] = useState<YouTubeSearchItem[]>([]);

  const [movies, setMovies] = useState<MovieRow[]>([]);
  const [moviesLoading, setMoviesLoading] = useState(true);
  const [librarySort, setLibrarySort] = useState<LibrarySort>('newest');
  const [libraryFilter, setLibraryFilter] = useState('');
  const [movieToDelete, setMovieToDelete] = useState<MovieRow | null>(null);
  const [movieToEdit, setMovieToEdit] = useState<MovieRow | null>(null);

  const [draftItem, setDraftItem] = useState<YouTubeSearchItem | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const loadMovies = useCallback(async () => {
    setMoviesLoading(true);
    const { data, error } = await supabase
      .from('movies')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) {
      toast.error('Could not load your catalogue.', { description: error.message });
      setMovies([]);
    } else {
      setMovies((data ?? []) as MovieRow[]);
    }
    setMoviesLoading(false);
  }, []);

  useEffect(() => {
    loadMovies();
  }, [loadMovies]);

  const runSearch = useCallback(async (q: string) => {
    if (!q.trim()) return;

    setIsSearching(true);
    setHasSearched(true);

    try {
      const result = await searchYouTube(q, 12);
      setYoutubeResults(result.results);
      setExistingVideoIds(result.existingVideoIds);
    } catch (err) {
      toast.error('YouTube search failed', {
        description: err instanceof Error ? err.message : 'Try again in a moment.',
      });
      setYoutubeResults([]);
      setExistingVideoIds([]);
    } finally {
      setIsSearching(false);
    }
  }, []);

  const loadLatestMovies = useCallback(async () => {
    setIsSearching(true);
    setHasSearched(true);

    try {
      const result = await getLatestMovies(20);
      setYoutubeResults(result.results);
      setExistingVideoIds(result.existingVideoIds);
    } catch (err) {
      toast.error('Could not load latest movies', {
        description: err instanceof Error ? err.message : 'Try again in a moment.',
      });
      setYoutubeResults([]);
      setExistingVideoIds([]);
    } finally {
      setIsSearching(false);
    }
  }, []);

  const loadLatestTrailers = useCallback(async () => {
    setIsSearching(true);
    setHasSearched(true);

    try {
      const result = await getLatestTrailers(20);
      setYoutubeResults(result.results);
      setExistingVideoIds(result.existingVideoIds);
    } catch (err) {
      toast.error('Could not load latest trailers', {
        description: err instanceof Error ? err.message : 'Try again in a moment.',
      });
      setYoutubeResults([]);
      setExistingVideoIds([]);
    } finally {
      setIsSearching(false);
    }
  }, []);

  const onSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch(query);
  };

  const openAddDialog = (item: YouTubeSearchItem) => {
    setDraftItem(item);
  };

  const closeAddDialog = () => {
    setDraftItem(null);
  };

  const handleAddMovie = async (values: MovieInsert) => {
    setIsSaving(true);
    try {
      const { error } = await supabase
        .from('movies')
        .upsert(values as MovieRow, { onConflict: 'id' })
        .select()
        .single();

      if (error) throw error;
      toast.success(`"${values.title}" added to your catalogue.`);
      setExistingVideoIds((prev) => [...prev, values.youtube_video_id]);
      await loadMovies();
      closeAddDialog();
    } catch (err) {
      toast.error('Could not save the movie.', {
        description: err instanceof Error ? err.message : 'Unexpected error.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdateMovie = async (values: MovieInsert) => {
    setIsSaving(true);
    try {
      const { error } = await supabase
        .from('movies')
        .upsert(values as MovieRow, { onConflict: 'id' })
        .select()
        .single();

      if (error) throw error;
      toast.success(`"${values.title}" updated successfully.`);
      await loadMovies();
      setMovieToEdit(null);
    } catch (err) {
      toast.error('Could not update the movie.', {
        description: err instanceof Error ? err.message : 'Unexpected error.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteMovie = async () => {
    if (!movieToDelete) return;
    const target = movieToDelete;
    setMovieToDelete(null);
    const { error } = await supabase.from('movies').delete().eq('id', target.id);
    if (error) {
      toast.error('Delete failed.', { description: error.message });
      return;
    }
    toast.success(`"${target.title}" removed from your catalogue.`);
    setMovies((prev) => prev.filter((m) => m.id !== target.id));
    setExistingVideoIds((prev) => prev.filter((id) => id !== target.youtube_video_id));
  };

  const stats = useMemo(() => {
    const total = movies.length;
    const featured = movies.filter((m) => m.featured).length;
    const trending = movies.filter((m) => m.trending).length;
    const upcoming = movies.filter((m) => m.status === 'upcoming').length;
    return { total, featured, trending, upcoming };
  }, [movies]);

  const filteredMovies = useMemo(() => {
    const q = libraryFilter.trim().toLowerCase();
    const list = q
      ? movies.filter(
          (m) =>
            m.title.toLowerCase().includes(q) ||
            m.genres.some((g) => g.toLowerCase().includes(q)) ||
            m.director.toLowerCase().includes(q) ||
            m.studio.toLowerCase().includes(q),
        )
      : movies;

    const sorted = [...list];
    switch (librarySort) {
      case 'rating':
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      case 'title':
        sorted.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case 'year':
        sorted.sort((a, b) => b.release_year - a.release_year);
        break;
      default:
        sorted.sort(
          (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
        );
    }
    return sorted;
  }, [movies, libraryFilter, librarySort]);

  return (
    <div className="space-y-8 mt-16">
      <Toaster richColors position="top-right" />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <h2 className="text-lg font-semibold">
            {tab === 'latest-movies'
              ? 'Latest Animation Movies'
              : tab === 'latest-trailers'
                ? 'Latest Animation Trailers'
                : tab === 'library'
                  ? 'My Library'
                  : 'Search YouTube'}
          </h2>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatCard label="Total" value={stats.total} />
          <StatCard label="Featured" value={stats.featured} />
          <StatCard label="Trending" value={stats.trending} />
          <StatCard label="Upcoming" value={stats.upcoming} />
        </div>
      </div>

      <div className="flex flex-wrap rounded-lg border border-border bg-muted p-1">
        <TabButton active={tab === 'search'} onClick={() => setTab('search')}>
          <div className="flex items-center justify-center gap-2">
            <Search className="mr-2 h-4 w-4" />
            Search
          </div>
        </TabButton>

        <TabButton
          active={tab === 'latest-movies'}
          onClick={() => {
            setTab('latest-movies');
            loadLatestMovies();
          }}
        >
          <div className="flex items-center justify-center gap-2">
            <Film className="mr-2 h-4 w-4" />
            Latest Movies
          </div>
        </TabButton>

        <TabButton
          active={tab === 'latest-trailers'}
          onClick={() => {
            setTab('latest-trailers');
            loadLatestTrailers();
          }}
        >
          <div className="flex items-center justify-center gap-2">
            <Youtube className="mr-2 h-4 w-4" />
            Latest Trailers
          </div>
        </TabButton>

        <TabButton active={tab === 'library'} onClick={() => setTab('library')}>
          <div className="flex items-center justify-center gap-2">
            <Film className="mr-2 h-4 w-4" />
            My Library
          </div>
        </TabButton>
      </div>

      {tab !== 'library' ? (
        <section className="space-y-6">
          <form onSubmit={onSearchSubmit} className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search for a movie trailer - e.g. 'Spider-Man Into the Spider-Verse trailer'"
                className="pl-10"
                autoFocus
              />
            </div>
            <Button type="submit" disabled={isSearching || !query.trim()}>
              {isSearching ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Search
            </Button>
          </form>

          {isSearching ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="aspect-video animate-pulse rounded-lg bg-muted" />
              ))}
            </div>
          ) : youtubeResults.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {youtubeResults.map((item) => {
                const youtubeVideoId = item.videoId?.trim() || item.id?.trim() || '';
                const alreadyAdded = existingVideoIds.includes(youtubeVideoId);
                return (
                  <Card
                    key={item.id}
                    className="group overflow-hidden p-0 transition-shadow hover:shadow-lg"
                  >
                    <div className="relative aspect-video overflow-hidden bg-muted">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.thumbnail}
                        alt={item.title}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                      <div className="absolute bottom-0 left-0 right-0 p-3">
                        <div className="flex items-center gap-2">
                          <Youtube className="h-4 w-4 text-red-500" />
                          <span className="text-base text-white/80">{item.channelTitle}</span>
                        </div>
                      </div>
                      {alreadyAdded && (
                        <Badge className="absolute right-2 top-2 gap-1 bg-emerald-500 text-white hover:bg-emerald-500">
                          <CheckCircle2 className="h-3 w-3" /> Added
                        </Badge>
                      )}
                    </div>
                    <CardContent className="space-y-3 p-4">
                      <h3 className="line-clamp-2 font-semibold leading-snug" title={item.title}>
                        {item.title}
                      </h3>
                      <p className="line-clamp-2 text-base text-muted-foreground">
                        {item.description}
                      </p>
                      <Button
                        className="w-full"
                        variant={alreadyAdded ? 'secondary' : 'default'}
                        onClick={() => openAddDialog(item)}
                      >
                        <Plus className="mr-2 h-4 w-4" />
                        {alreadyAdded ? 'Edit details & re-add' : 'Add to catalogue'}
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : hasSearched ? (
            <EmptyState
              icon={Search}
              title="No results found"
              description="Try a different movie title, add the word 'trailer', or check your spelling."
            />
          ) : (
            <EmptyState
              icon={Youtube}
              title="Search for movie trailers"
              description="Type a movie name above to search YouTube. Pick a result to fill in the details and add it to your site."
            />
          )}
        </section>
      ) : (
        <section className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={libraryFilter}
                onChange={(e) => setLibraryFilter(e.target.value)}
                placeholder="Filter by title, genre, director or studio"
                className="pl-10"
              />
            </div>
            <Select
              value={librarySort}
              onValueChange={(v) => setLibrarySort(v as LibrarySort)}
            >
              <SelectTrigger className="sm:w-48">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest first</SelectItem>
                <SelectItem value="rating">Highest rated</SelectItem>
                <SelectItem value="title">Title A–Z</SelectItem>
                <SelectItem value="year">Release year</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {moviesLoading ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {Array.from({ length: 10 }).map((_, i) => (
                <div key={i} className="aspect-[2/3] animate-pulse rounded-lg bg-muted" />
              ))}
            </div>
          ) : filteredMovies.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {filteredMovies.map((movie) => (
                <MovieCard
                  key={movie.id}
                  movie={movie}
                  onEdit={() => setMovieToEdit(movie)}
                  onDelete={() => setMovieToDelete(movie)}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Film}
              title={movies.length === 0 ? 'Your catalogue is empty' : 'No movies match your filter'}
              description={
                movies.length === 0
                  ? 'Switch to the Search tab to add your first movie.'
                  : 'Clear the filter or try another keyword.'
              }
            />
          )}
        </section>
      )}

      {draftItem ? (
        <AddMovieDialog
          item={draftItem}
          onClose={closeAddDialog}
          onSubmit={handleAddMovie}
          isSaving={isSaving}
        />
      ) : null}

      {movieToEdit ? (
        <EditMovieDialog
          movie={movieToEdit}
          onClose={() => setMovieToEdit(null)}
          onSubmit={handleUpdateMovie}
          isSaving={isSaving}
        />
      ) : null}

      <AlertDialog
        open={!!movieToDelete}
        onOpenChange={(open) => !open && setMovieToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove this movie?</AlertDialogTitle>
            <AlertDialogDescription>
              &ldquo;{movieToDelete?.title}&rdquo; will be removed from your catalogue and will no
              longer appear on your site. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteMovie}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-border bg-card px-4 py-3">
      <p className="text-2xl font-bold leading-none">{value}</p>
      <p className="mt-1 text-base text-muted-foreground">{label}</p>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-md px-4 py-2 text-base font-medium transition-colors ${
        active ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
      }`}
    >
      {children}
    </button>
  );
}

function EmptyState({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof Search;
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-16 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-muted">
        <Icon className="h-7 w-7 text-muted-foreground" />
      </div>
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="mt-1 max-w-md text-base text-muted-foreground">{description}</p>
    </div>
  );
}

function MovieCard({
  movie,
  onEdit,
  onDelete,
}: {
  movie: MovieRow;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="group relative overflow-hidden rounded-lg border border-border bg-card">
      <div className="relative aspect-[2/3] overflow-hidden bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={movie.poster_path}
          alt={movie.title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
        <div className="absolute right-2 top-2 flex flex-col gap-1">
          {movie.featured && (
            <Badge className="bg-amber-500 text-white hover:bg-amber-500">Featured</Badge>
          )}
          {movie.trending && (
            <Badge className="bg-sky-500 text-white hover:bg-sky-500">Trending</Badge>
          )}
        </div>
        <div className="absolute bottom-0 left-0 right-0 p-3 text-white">
          <div className="mb-1 flex items-center gap-1 text-base">
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
            <span>{Number(movie.rating).toFixed(1)}</span>
            <span className="text-white/60">·</span>
            <span>{movie.release_year}</span>
          </div>
          <h3 className="line-clamp-2 text-base font-semibold leading-snug">{movie.title}</h3>
          <p className="mt-1 line-clamp-1 text-base text-white/70">{movie.genres.join(', ')}</p>
        </div>
      </div>
      <div className="flex items-center justify-between gap-1 p-2">
        <Badge variant="outline" className="capitalize">
          {movie.status}
        </Badge>
        <div className="flex items-center gap-1">
          <Button
            size="sm"
            variant="ghost"
            className="h-8 w-8 p-0 text-muted-foreground hover:bg-primary/10 hover:text-primary"
            onClick={onEdit}
            aria-label={`Edit ${movie.title}`}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="h-8 w-8 p-0 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
            onClick={onDelete}
            aria-label={`Remove ${movie.title}`}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

interface AddFormState {
  title: string;
  slug: string;
  overview: string;
  tagline: string;
  poster_path: string;
  backdrop_path: string;
  release_date: string;
  runtime: string;
  genres: string[];
  rating: string;
  vote_count: string;
  language: string;
  country: string;
  studio: string;
  director: string;
  writers: string;
  keywords: string;
  age_rating: string;
  status: Movie['status'];
  featured: boolean;
  trending: boolean;
  award_winning: boolean;
  family_friendly: boolean;
  classic: boolean;
}

function AddMovieDialog({
  item,
  onClose,
  onSubmit,
  isSaving,
}: {
  item: YouTubeSearchItem;
  onClose: () => void;
  onSubmit: (values: MovieInsert) => Promise<void>;
  isSaving: boolean;
}) {
  const [form, setForm] = useState<AddFormState>({
    title:
      item.title.replace(/\s*[-–|]\s*official.*$/i, '').replace(/\(.*?\)/g, '').trim() ||
      item.title,
    slug: '',
    overview: item.description.slice(0, 600),
    tagline: '',
    poster_path: `https://i.ytimg.com/vi/${item.id}/sddefault.jpg`,
    backdrop_path: `https://i.ytimg.com/vi/${item.id}/sddefault.jpg`,
    release_date: new Date().toISOString().slice(0, 10),
    runtime: '0',
    genres: [],
    rating: '0',
    vote_count: '0',
    language: 'en',
    country: 'US',
    studio: item.channelTitle,
    director: '',
    writers: '',
    keywords: '',
    age_rating: '',
    status: 'released',
    featured: false,
    trending: false,
    award_winning: false,
    family_friendly: false,
    classic: false,
  });

  useEffect(() => {
    setForm((prev) => ({ ...prev, slug: slugify(prev.title || item.title) }));
  }, [item.title]);

  const update = <K extends keyof AddFormState>(key: K, value: AddFormState[K]) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'title') {
        next.slug = slugify(value as string);
      }
      return next;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const youtubeVideoId = item.videoId?.trim() || item.id?.trim() || '';

    if (!youtubeVideoId) {
      console.error('No YouTube video ID found:', item);
      toast.error('Could not find YouTube video ID.');
      return;
    }

    const releaseDate = form.release_date || new Date().toISOString().slice(0, 10);
    const releaseYear = parseInt(form.release_date.slice(0, 4), 10) || new Date().getFullYear();

    const values: MovieInsert = {
      id: makeMovieId(form.title || item.title),
      title: form.title.trim() || item.title,
      slug: form.slug || slugify(form.title || item.title),
      overview: form.overview.trim(),
      tagline: form.tagline.trim() || '',
      poster_path: `https://i.ytimg.com/vi/${youtubeVideoId}/sddefault.jpg`,
      backdrop_path: `https://i.ytimg.com/vi/${youtubeVideoId}/sddefault.jpg`,
      release_date: releaseDate,
      runtime: Math.max(0, parseInt(form.runtime, 10) || 0),
      genres: form.genres,
      rating: Math.min(10, Math.max(0, parseFloat(form.rating) || 0)),
      vote_count: Math.max(0, parseInt(form.vote_count, 10) || 0),
      language: form.language.trim() || 'en',
      country: form.country.trim() || 'US',
      studio: form.studio.trim(),
      director: form.director.trim(),
      writers: form.writers
        .split(',')
        .map((w) => w.trim())
        .filter(Boolean),
      cast_members: [],
      keywords: form.keywords
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean),
      age_rating: form.age_rating.trim() || '',
      youtube_video_id: youtubeVideoId,
      youtube_channel: item.channelTitle,
      youtube_title: item.title,
      youtube_thumbnail: item.thumbnail,
      status: form.status,
      featured: form.featured,
      trending: form.trending,
      award_winning: form.award_winning,
      family_friendly: form.family_friendly,
      classic: form.classic,
      release_year: releaseYear,
    };

    onSubmit(values);
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Youtube className="h-5 w-5 text-red-500" /> Add movie to catalogue
          </DialogTitle>
          <DialogDescription>
            Review the YouTube details and fill in the catalogue fields. The video ID, channel, and
            thumbnail are locked from the search result.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="overflow-hidden rounded-lg border border-border">
            <div className="relative aspect-video bg-muted">
              <iframe
                src={`https://www.youtube.com/embed/${item.videoId || item.id}?rel=0`}
                title={item.title}
                className="absolute inset-0 h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Title" required>
              <Input
                value={form.title}
                onChange={(e) => update('title', e.target.value)}
                required
              />
            </Field>
            <Field label="Slug" required>
              <Input
                value={form.slug}
                onChange={(e) => update('slug', e.target.value)}
                required
              />
            </Field>
          </div>

          <Field label="Overview (Markdown supported)">
            <Textarea
              value={form.overview}
              onChange={(e) => update('overview', e.target.value)}
              rows={4}
              placeholder="You can use **bold**, *italic*, lists, [links](url), etc."
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Tagline">
              <Input value={form.tagline} onChange={(e) => update('tagline', e.target.value)} />
            </Field>
            <Field label="Age rating">
              <Input
                value={form.age_rating}
                onChange={(e) => update('age_rating', e.target.value)}
                placeholder="PG, PG-13, R..."
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Poster URL">
              <Input
                value={form.poster_path}
                onChange={(e) => update('poster_path', e.target.value)}
              />
            </Field>
            <Field label="Backdrop URL">
              <Input
                value={form.backdrop_path}
                onChange={(e) => update('backdrop_path', e.target.value)}
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Release date">
              <Input
                type="date"
                value={form.release_date}
                onChange={(e) => update('release_date', e.target.value)}
              />
            </Field>
            <Field label="Runtime (min)">
              <Input
                type="number"
                min="0"
                value={form.runtime}
                onChange={(e) => update('runtime', e.target.value)}
              />
            </Field>
            <Field label="Status">
              <Select
                value={form.status}
                onValueChange={(v) => update('status', v as Movie['status'])}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Rating (0–10)">
              <Input
                type="number"
                step="0.1"
                min="0"
                max="10"
                value={form.rating}
                onChange={(e) => update('rating', e.target.value)}
              />
            </Field>
            <Field label="Vote count">
              <Input
                type="number"
                min="0"
                value={form.vote_count}
                onChange={(e) => update('vote_count', e.target.value)}
              />
            </Field>
            <Field label="Genres">
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full justify-between font-normal"
                  >
                    {form.genres.length > 0 ? form.genres.join(', ') : 'Select genres'}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent
                  className="w-[var(--radix-popover-trigger-width)] p-2"
                  align="start"
                >
                  <div className="max-h-64 overflow-y-auto">
                    {GENRES.map((genre) => {
                      const selected = form.genres.includes(genre);
                      return (
                        <label
                          key={genre}
                          className="flex cursor-pointer items-center gap-3 rounded-md px-3 py-2 hover:bg-muted"
                        >
                          <Checkbox
                            checked={selected}
                            onCheckedChange={(checked) => {
                              const newGenres = checked
                                ? [...form.genres, genre]
                                : form.genres.filter((g) => g !== genre);
                              update('genres', newGenres);
                            }}
                          />
                          <span className="text-base">{genre}</span>
                          {selected && <Check className="ml-auto h-4 w-4" />}
                        </label>
                      );
                    })}
                  </div>
                </PopoverContent>
              </Popover>
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Director">
              <Input value={form.director} onChange={(e) => update('director', e.target.value)} />
            </Field>
            <Field label="Writers (comma separated)">
              <Input value={form.writers} onChange={(e) => update('writers', e.target.value)} />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Studio">
              <Input value={form.studio} onChange={(e) => update('studio', e.target.value)} />
            </Field>
            <Field label="Language">
              <Input
                value={form.language}
                onChange={(e) => update('language', e.target.value)}
                placeholder="en, ja..."
              />
            </Field>
            <Field label="Country">
              <Input
                value={form.country}
                onChange={(e) => update('country', e.target.value)}
                placeholder="US, JP..."
              />
            </Field>
          </div>

          <Field label="Keywords (comma separated)">
            <Input value={form.keywords} onChange={(e) => update('keywords', e.target.value)} />
          </Field>

          <div className="rounded-lg border border-border bg-muted/40 p-4">
            <p className="mb-3 text-base font-medium">Badges &amp; collections</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {FEATURE_FLAGS.map(({ key, label, icon: Icon }) => (
                <div key={key} className="flex items-center justify-between">
                  <Label htmlFor={key} className="flex items-center gap-2 text-base font-normal">
                    <Icon className="h-4 w-4 text-muted-foreground" />
                    {label}
                  </Label>
                  <Switch
                    id={key}
                    checked={form[key]}
                    onCheckedChange={(checked) => update(key, checked)}
                  />
                </div>
              ))}
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={isSaving}>
              <X className="mr-2 h-4 w-4" /> Cancel
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Plus className="mr-2 h-4 w-4" />
              )}
              Add to catalogue
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function EditMovieDialog({
  movie,
  onClose,
  onSubmit,
  isSaving,
}: {
  movie: MovieRow;
  onClose: () => void;
  onSubmit: (values: MovieInsert) => Promise<void>;
  isSaving: boolean;
}) {
  const [form, setForm] = useState<AddFormState>({
    title: movie.title,
    slug: movie.slug,
    overview: movie.overview || '',
    tagline: movie.tagline || '',
    poster_path: movie.poster_path,
    backdrop_path: movie.backdrop_path,
    release_date: movie.release_date?.slice(0, 10) || new Date().toISOString().slice(0, 10),
    runtime: String(movie.runtime ?? 0),
    genres: movie.genres || [],
    rating: String(movie.rating ?? 0),
    vote_count: String(movie.vote_count ?? 0),
    language: movie.language || 'en',
    country: movie.country || 'US',
    studio: movie.studio || '',
    director: movie.director || '',
    writers: (movie.writers || []).join(', '),
    keywords: (movie.keywords || []).join(', '),
    age_rating: movie.age_rating || '',
    status: movie.status || 'released',
    featured: movie.featured ?? false,
    trending: movie.trending ?? false,
    award_winning: movie.award_winning ?? false,
    family_friendly: movie.family_friendly ?? false,
    classic: movie.classic ?? false,
  });

  const update = <K extends keyof AddFormState>(key: K, value: AddFormState[K]) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'title') {
        next.slug = slugify(value as string);
      }
      return next;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const releaseDate = form.release_date || new Date().toISOString().slice(0, 10);
    const releaseYear = parseInt(form.release_date.slice(0, 4), 10) || new Date().getFullYear();

    const values: MovieInsert = {
      id: movie.id, // keep existing id
      title: form.title.trim(),
      slug: form.slug || slugify(form.title),
      overview: form.overview.trim(),
      tagline: form.tagline.trim() || '',
      poster_path: form.poster_path.trim(),
      backdrop_path: form.backdrop_path.trim(),
      release_date: releaseDate,
      runtime: Math.max(0, parseInt(form.runtime, 10) || 0),
      genres: form.genres,
      rating: Math.min(10, Math.max(0, parseFloat(form.rating) || 0)),
      vote_count: Math.max(0, parseInt(form.vote_count, 10) || 0),
      language: form.language.trim() || 'en',
      country: form.country.trim() || 'US',
      studio: form.studio.trim(),
      director: form.director.trim(),
      writers: form.writers
        .split(',')
        .map((w) => w.trim())
        .filter(Boolean),
      cast_members: movie.cast_members || [],
      keywords: form.keywords
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean),
      age_rating: form.age_rating.trim() || '',
      youtube_video_id: movie.youtube_video_id,
      youtube_channel: movie.youtube_channel,
      youtube_title: movie.youtube_title,
      youtube_thumbnail: movie.youtube_thumbnail,
      status: form.status,
      featured: form.featured,
      trending: form.trending,
      award_winning: form.award_winning,
      family_friendly: form.family_friendly,
      classic: form.classic,
      release_year: releaseYear,
    };

    onSubmit(values);
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Pencil className="h-5 w-5" /> Edit movie
          </DialogTitle>
          <DialogDescription>
            Update the catalogue details for this movie. YouTube video information is preserved.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          {movie.youtube_video_id && (
            <div className="overflow-hidden rounded-lg border border-border">
              <div className="relative aspect-video bg-muted">
                <iframe
                  src={`https://www.youtube.com/embed/${movie.youtube_video_id}?rel=0`}
                  title={movie.title}
                  className="absolute inset-0 h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              </div>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Title" required>
              <Input
                value={form.title}
                onChange={(e) => update('title', e.target.value)}
                required
              />
            </Field>
            <Field label="Slug" required>
              <Input
                value={form.slug}
                onChange={(e) => update('slug', e.target.value)}
                required
              />
            </Field>
          </div>

          <Field label="Overview (Markdown supported)">
            <Textarea
              value={form.overview}
              onChange={(e) => update('overview', e.target.value)}
              rows={4}
              placeholder="You can use **bold**, *italic*, lists, [links](url), etc."
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Tagline">
              <Input value={form.tagline} onChange={(e) => update('tagline', e.target.value)} />
            </Field>
            <Field label="Age rating">
              <Input
                value={form.age_rating}
                onChange={(e) => update('age_rating', e.target.value)}
                placeholder="PG, PG-13, R..."
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Poster URL">
              <Input
                value={form.poster_path}
                onChange={(e) => update('poster_path', e.target.value)}
              />
            </Field>
            <Field label="Backdrop URL">
              <Input
                value={form.backdrop_path}
                onChange={(e) => update('backdrop_path', e.target.value)}
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Release date">
              <Input
                type="date"
                value={form.release_date}
                onChange={(e) => update('release_date', e.target.value)}
              />
            </Field>
            <Field label="Runtime (min)">
              <Input
                type="number"
                min="0"
                value={form.runtime}
                onChange={(e) => update('runtime', e.target.value)}
              />
            </Field>
            <Field label="Status">
              <Select
                value={form.status}
                onValueChange={(v) => update('status', v as Movie['status'])}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Rating (0–10)">
              <Input
                type="number"
                step="0.1"
                min="0"
                max="10"
                value={form.rating}
                onChange={(e) => update('rating', e.target.value)}
              />
            </Field>
            <Field label="Vote count">
              <Input
                type="number"
                min="0"
                value={form.vote_count}
                onChange={(e) => update('vote_count', e.target.value)}
              />
            </Field>
            <Field label="Genres">
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full justify-between font-normal"
                  >
                    {form.genres.length > 0 ? form.genres.join(', ') : 'Select genres'}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent
                  className="w-[var(--radix-popover-trigger-width)] p-2"
                  align="start"
                >
                  <div className="max-h-64 overflow-y-auto">
                    {GENRES.map((genre) => {
                      const selected = form.genres.includes(genre);
                      return (
                        <label
                          key={genre}
                          className="flex cursor-pointer items-center gap-3 rounded-md px-3 py-2 hover:bg-muted"
                        >
                          <Checkbox
                            checked={selected}
                            onCheckedChange={(checked) => {
                              const newGenres = checked
                                ? [...form.genres, genre]
                                : form.genres.filter((g) => g !== genre);
                              update('genres', newGenres);
                            }}
                          />
                          <span className="text-base">{genre}</span>
                          {selected && <Check className="ml-auto h-4 w-4" />}
                        </label>
                      );
                    })}
                  </div>
                </PopoverContent>
              </Popover>
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Director">
              <Input value={form.director} onChange={(e) => update('director', e.target.value)} />
            </Field>
            <Field label="Writers (comma separated)">
              <Input value={form.writers} onChange={(e) => update('writers', e.target.value)} />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Studio">
              <Input value={form.studio} onChange={(e) => update('studio', e.target.value)} />
            </Field>
            <Field label="Language">
              <Input
                value={form.language}
                onChange={(e) => update('language', e.target.value)}
                placeholder="en, ja..."
              />
            </Field>
            <Field label="Country">
              <Input
                value={form.country}
                onChange={(e) => update('country', e.target.value)}
                placeholder="US, JP..."
              />
            </Field>
          </div>

          <Field label="Keywords (comma separated)">
            <Input value={form.keywords} onChange={(e) => update('keywords', e.target.value)} />
          </Field>

          <div className="rounded-lg border border-border bg-muted/40 p-4">
            <p className="mb-3 text-base font-medium">Badges &amp; collections</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {FEATURE_FLAGS.map(({ key, label, icon: Icon }) => (
                <div key={key} className="flex items-center justify-between">
                  <Label htmlFor={`edit-${key}`} className="flex items-center gap-2 text-base font-normal">
                    <Icon className="h-4 w-4 text-muted-foreground" />
                    {label}
                  </Label>
                  <Switch
                    id={`edit-${key}`}
                    checked={form[key]}
                    onCheckedChange={(checked) => update(key, checked)}
                  />
                </div>
              ))}
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={isSaving}>
              <X className="mr-2 h-4 w-4" /> Cancel
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Pencil className="mr-2 h-4 w-4" />
              )}
              Save changes
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-base font-medium text-muted-foreground">
        {label} {required && <span className="text-destructive">*</span>}
      </Label>
      {children}
    </div>
  );
}


// 'use client';

// import { useCallback, useEffect, useMemo, useState } from 'react';
// import {
//   Search,
//   Plus,
//   Trash2,
//   Star,
//   Film,
//   TrendingUp,
//   Award,
//   Heart,
//   Clapperboard,
//   Youtube,
//   Loader2,
//   CheckCircle2,
//   X,
// } from 'lucide-react';

// import { supabase } from '@/lib/supabase';
// import {
//   searchYouTube,
//   getLatestMovies,
//   getLatestTrailers,
// } from '@/lib/youtube';
// import { slugify, makeMovieId } from '@/lib/slugify';
// import type { Movie, YouTubeSearchItem } from '@/lib/types';

// import { Button } from '@/components/ui/button';
// import { Input } from '@/components/ui/input';
// import { Badge } from '@/components/ui/badge';
// import { Card, CardContent } from '@/components/ui/card';
// import { Textarea } from '@/components/ui/textarea';
// import { Label } from '@/components/ui/label';
// import { Switch } from '@/components/ui/switch';
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from '@/components/ui/select';
// import {
//   Dialog,
//   DialogContent,
//   DialogDescription,
//   DialogFooter,
//   DialogHeader,
//   DialogTitle,
// } from '@/components/ui/dialog';
// import {
//   AlertDialog,
//   AlertDialogAction,
//   AlertDialogCancel,
//   AlertDialogContent,
//   AlertDialogDescription,
//   AlertDialogFooter,
//   AlertDialogHeader,
//   AlertDialogTitle,
// } from '@/components/ui/alert-dialog';
// import { toast } from 'sonner';
// import { Toaster } from '@/components/ui/sonner';

// type MovieRow = Movie;
// type MovieInsert = Omit<Movie, 'created_at' | 'updated_at'>;

// type LibrarySort = 'newest' | 'rating' | 'title' | 'year';

// const STATUS_OPTIONS: { value: Movie['status']; label: string }[] = [
//   { value: 'released', label: 'Released' },
//   { value: 'upcoming', label: 'Upcoming' },
//   { value: 'rumored', label: 'Rumored' },
// ];

// const FEATURE_FLAGS: { key: keyof Pick<Movie, 'featured' | 'trending' | 'award_winning' | 'family_friendly' | 'classic'>; label: string; icon: typeof Star }[] = [
//   { key: 'featured', label: 'Featured', icon: Star },
//   { key: 'trending', label: 'Trending', icon: TrendingUp },
//   { key: 'award_winning', label: 'Award-winning', icon: Award },
//   { key: 'family_friendly', label: 'Family friendly', icon: Heart },
//   { key: 'classic', label: 'Classic', icon: Clapperboard },
// ];

// import { Check, ChevronsUpDown } from 'lucide-react';
// import { Popover, PopoverContent, PopoverTrigger, } from '@/components/ui/popover';
// import { Checkbox } from '@/components/ui/checkbox';
// const GENRES = ['Animation', 'Action', 'Adventure', 'Comedy', 'Drama', 'Family', 'Fantasy', 'Horror', 'Mystery', 'Romance', 'Science Fiction', 'Thriller', 'Musical', 'Documentary', 'Crime', 'History',];

// export default function AdminDashboardPage() {
//   const [tab, setTab] = useState<
//     'search' | 'latest-movies' | 'latest-trailers' | 'library'
//   >('search');
//   const [query, setQuery] = useState('');
//   const [existingVideoIds, setExistingVideoIds] = useState<string[]>([]);
//   const [isSearching, setIsSearching] = useState(false);
//   const [hasSearched, setHasSearched] = useState(false);
//   const [youtubeResults, setYoutubeResults] = useState<YouTubeSearchItem[]>([]);

//   const [movies, setMovies] = useState<MovieRow[]>([]);
//   const [moviesLoading, setMoviesLoading] = useState(true);
//   const [librarySort, setLibrarySort] = useState<LibrarySort>('newest');
//   const [libraryFilter, setLibraryFilter] = useState('');
//   const [movieToDelete, setMovieToDelete] = useState<MovieRow | null>(null);

//   const [draftItem, setDraftItem] = useState<YouTubeSearchItem | null>(null);
//   const [isSaving, setIsSaving] = useState(false);

//   const loadMovies = useCallback(async () => {
//     setMoviesLoading(true);
//     const { data, error } = await supabase
//       .from('movies')
//       .select('*')
//       .order('created_at', { ascending: false });
//     if (error) {
//       toast.error('Could not load your catalogue.', { description: error.message });
//       setMovies([]);
//     } else {
//       setMovies((data ?? []) as MovieRow[]);
//     }
//     setMoviesLoading(false);
//   }, []);

//   useEffect(() => {
//     loadMovies();
//   }, [loadMovies]);

//   const runSearch = useCallback(async (q: string) => {
//     if (!q.trim()) return;

//     setIsSearching(true);
//     setHasSearched(true);

//     try {
//       const result = await searchYouTube(q, 12);

//       setYoutubeResults(result.results);
//       setExistingVideoIds(result.existingVideoIds);
//     } catch (err) {
//       toast.error('YouTube search failed', {
//         description:
//           err instanceof Error
//             ? err.message
//             : 'Try again in a moment.',
//       });

//       setYoutubeResults([]);
//       setExistingVideoIds([]);
//     } finally {
//       setIsSearching(false);
//     }
//   }, []);

//   const loadLatestMovies = useCallback(async () => {
//     setIsSearching(true);
//     setHasSearched(true);

//     try {
//       const result = await getLatestMovies(20);

//       setYoutubeResults(result.results);
//       setExistingVideoIds(result.existingVideoIds);
//     } catch (err) {
//       toast.error('Could not load latest movies', {
//         description:
//           err instanceof Error
//             ? err.message
//             : 'Try again in a moment.',
//       });

//       setYoutubeResults([]);
//       setExistingVideoIds([]);
//     } finally {
//       setIsSearching(false);
//     }
//   }, []);

//   const loadLatestTrailers = useCallback(async () => {
//     setIsSearching(true);
//     setHasSearched(true);

//     try {
//       const result = await getLatestTrailers(20);

//       setYoutubeResults(result.results);
//       setExistingVideoIds(result.existingVideoIds);
//     } catch (err) {
//       toast.error('Could not load latest trailers', {
//         description:
//           err instanceof Error
//             ? err.message
//             : 'Try again in a moment.',
//       });

//       setYoutubeResults([]);
//       setExistingVideoIds([]);
//     } finally {
//       setIsSearching(false);
//     }
//   }, []);

//   const onSearchSubmit = (e: React.FormEvent) => {
//     e.preventDefault();
//     runSearch(query);
//   };

//   const openAddDialog = (item: YouTubeSearchItem) => {
//     setDraftItem(item);
//   };

//   const closeAddDialog = () => {
//     setDraftItem(null);
//   };

//   const handleAddMovie = async (values: MovieInsert) => {
//     setIsSaving(true);
//     try {
//       const { data, error } = await supabase
//         .from('movies')
//         .upsert(values as MovieRow, { onConflict: 'id' })
//         .select()
//         .single();


//       if (error) throw error;
//       toast.success(`"${values.title}" added to your catalogue.`);
//       setExistingVideoIds((prev) => [...prev, values.youtube_video_id]);
//       await loadMovies();
//       closeAddDialog();
//     } catch (err) {
//       toast.error('Could not save the movie.', {
//         description: err instanceof Error ? err.message : 'Unexpected error.',
//       });
//     } finally {
//       setIsSaving(false);
//     }
//   };

//   const handleDeleteMovie = async () => {
//     if (!movieToDelete) return;
//     const target = movieToDelete;
//     setMovieToDelete(null);
//     const { error } = await supabase.from('movies').delete().eq('id', target.id);
//     if (error) {
//       toast.error('Delete failed.', { description: error.message });
//       return;
//     }
//     toast.success(`"${target.title}" removed from your catalogue.`);
//     setMovies((prev) => prev.filter((m) => m.id !== target.id));
//     setExistingVideoIds((prev) => prev.filter((id) => id !== target.youtube_video_id));
//   };

//   const stats = useMemo(() => {
//     const total = movies.length;
//     const featured = movies.filter((m) => m.featured).length;
//     const trending = movies.filter((m) => m.trending).length;
//     const upcoming = movies.filter((m) => m.status === 'upcoming').length;
//     return { total, featured, trending, upcoming };
//   }, [movies]);

//   const filteredMovies = useMemo(() => {
//     const q = libraryFilter.trim().toLowerCase();
//     const list = q
//       ? movies.filter(
//         (m) =>
//           m.title.toLowerCase().includes(q) ||
//           m.genres.some((g) => g.toLowerCase().includes(q)) ||
//           m.director.toLowerCase().includes(q) ||
//           m.studio.toLowerCase().includes(q),
//       )
//       : movies;

//     const sorted = [...list];
//     switch (librarySort) {
//       case 'rating':
//         sorted.sort((a, b) => b.rating - a.rating);
//         break;
//       case 'title':
//         sorted.sort((a, b) => a.title.localeCompare(b.title));
//         break;
//       case 'year':
//         sorted.sort((a, b) => b.release_year - a.release_year);
//         break;
//       default:
//         sorted.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
//     }
//     return sorted;
//   }, [movies, libraryFilter, librarySort]);

//   return (
//     <div className="space-y-8 mt-16">
//       <Toaster richColors position="top-right" />

//       <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
//         <div>
//           <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
//           <h2 className="text-lg font-semibold">
//             {tab === 'latest-movies'
//               ? 'Latest Animation Movies'
//               : tab === 'latest-trailers'
//                 ? 'Latest Animation Trailers'
//                 : 'Search YouTube'}
//           </h2>
//         </div>
//         <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
//           <StatCard label="Total" value={stats.total} />
//           <StatCard label="Featured" value={stats.featured} />
//           <StatCard label="Trending" value={stats.trending} />
//           <StatCard label="Upcoming" value={stats.upcoming} />
//         </div>
//       </div>

//       <div className="flex flex-wrap rounded-lg border border-border bg-muted p-1">
//         <TabButton
//           active={tab === 'latest-movies'}
//           onClick={() => setTab('latest-movies')}
//         >
//           <div className='flex items-center justify-center gap-2'>
//             <Search className="mr-2 h-4 w-4" />
//             Search
//           </div>
//         </TabButton>

//         <TabButton
//           active={tab === 'latest-movies'}
//           onClick={() => {
//             setTab('latest-movies');
//             loadLatestMovies();
//           }}

//         >
//           <div className="flex items-center justify-center gap-2">

//             <Film className="mr-2 h-4 w-4" />
//             Latest Movies
//           </div>
//         </TabButton>

//         <TabButton
//           active={tab === 'latest-trailers'}
//           onClick={() => {
//             setTab('latest-trailers');
//             loadLatestTrailers();
//           }}
//         >
//           <div className="flex items-center justify-center gap-2">

//             <Youtube className="mr-2 h-4 w-4" />
//             Latest Trailers
//           </div>
//         </TabButton>

//         <TabButton
//           active={tab === 'library'}
//           onClick={() => setTab('library')}
//         >
//           <div className="flex items-center justify-center gap-2">

//             <Film className="mr-2 h-4 w-4" />
//             My Library
//           </div>
//         </TabButton>
//       </div>

//       {tab !== 'library' ? (
//         <section className="space-y-6">
//           <form onSubmit={onSearchSubmit} className="flex flex-col gap-3 sm:flex-row">
//             <div className="relative flex-1">
//               <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
//               <Input
//                 value={query}
//                 onChange={(e) => setQuery(e.target.value)}
//                 placeholder="Search for a movie trailer - e.g. 'Spider-Man Into the Spider-Verse trailer'"
//                 className="pl-10"
//                 autoFocus
//               />
//             </div>
//             <Button type="submit" disabled={isSearching || !query.trim()}>
//               {isSearching ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
//               Search
//             </Button>
//           </form>

//           {isSearching ? (
//             <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
//               {Array.from({ length: 6 }).map((_, i) => (
//                 <div key={i} className="aspect-video animate-pulse rounded-lg bg-muted" />
//               ))}
//             </div>
//           ) : youtubeResults.length > 0 ? (
//             <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
//               {youtubeResults.map((item) => {
//                 const youtubeVideoId =
//                   item.videoId?.trim() ||
//                   item.id?.trim() ||
//                   '';
//                 const alreadyAdded = existingVideoIds.includes(youtubeVideoId);
//                 return (
//                   <Card
//                     key={item.id}
//                     className="group overflow-hidden p-0 transition-shadow hover:shadow-lg"
//                   >
//                     <div className="relative aspect-video overflow-hidden bg-muted">
//                       {/* eslint-disable-next-line @next/next/no-img-element */}
//                       <img
//                         src={item.thumbnail}
//                         alt={item.title}
//                         className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
//                         loading="lazy"
//                       />
//                       <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
//                       <div className="absolute bottom-0 left-0 right-0 p-3">
//                         <div className="flex items-center gap-2">
//                           <Youtube className="h-4 w-4 text-red-500" />
//                           <span className="text-base text-white/80">{item.channelTitle}</span>
//                         </div>
//                       </div>
//                       {alreadyAdded && (
//                         <Badge className="absolute right-2 top-2 gap-1 bg-emerald-500 text-white hover:bg-emerald-500">
//                           <CheckCircle2 className="h-3 w-3" /> Added
//                         </Badge>
//                       )}
//                     </div>
//                     <CardContent className="space-y-3 p-4">
//                       <h3 className="line-clamp-2 font-semibold leading-snug" title={item.title}>
//                         {item.title}
//                       </h3>
//                       <p className="line-clamp-2 text-base text-muted-foreground">{item.description}</p>
//                       <Button
//                         className="w-full"
//                         variant={alreadyAdded ? 'secondary' : 'default'}
//                         onClick={() => openAddDialog(item)}
//                       >
//                         <Plus className="mr-2 h-4 w-4" />
//                         {alreadyAdded ? 'Edit details & re-add' : 'Add to catalogue'}
//                       </Button>
//                     </CardContent>
//                   </Card>
//                 );
//               })}
//             </div>
//           ) : hasSearched ? (
//             <EmptyState
//               icon={Search}
//               title="No results found"
//               description="Try a different movie title, add the word 'trailer', or check your spelling."
//             />
//           ) : (
//             <EmptyState
//               icon={Youtube}
//               title="Search for movie trailers"
//               description="Type a movie name above to search YouTube. Pick a result to fill in the details and add it to your site."
//             />
//           )}
//         </section>
//       ) : (
//         <section className="space-y-6">
//           <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
//             <div className="relative flex-1">
//               <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
//               <Input
//                 value={libraryFilter}
//                 onChange={(e) => setLibraryFilter(e.target.value)}
//                 placeholder="Filter by title, genre, director or studio"
//                 className="pl-10"
//               />
//             </div>
//             <Select value={librarySort} onValueChange={(v) => setLibrarySort(v as LibrarySort)}>
//               <SelectTrigger className="sm:w-48">
//                 <SelectValue placeholder="Sort by" />
//               </SelectTrigger>
//               <SelectContent>
//                 <SelectItem value="newest">Newest first</SelectItem>
//                 <SelectItem value="rating">Highest rated</SelectItem>
//                 <SelectItem value="title">Title A–Z</SelectItem>
//                 <SelectItem value="year">Release year</SelectItem>
//               </SelectContent>
//             </Select>
//           </div>

//           {moviesLoading ? (
//             <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
//               {Array.from({ length: 10 }).map((_, i) => (
//                 <div key={i} className="aspect-[2/3] animate-pulse rounded-lg bg-muted" />
//               ))}
//             </div>
//           ) : filteredMovies.length > 0 ? (
//             <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
//               {filteredMovies.map((movie) => (
//                 <MovieCard key={movie.id} movie={movie} onDelete={() => setMovieToDelete(movie)} />
//               ))}
//             </div>
//           ) : (
//             <EmptyState
//               icon={Film}
//               title={movies.length === 0 ? 'Your catalogue is empty' : 'No movies match your filter'}
//               description={
//                 movies.length === 0
//                   ? 'Switch to the Search tab to add your first movie.'
//                   : 'Clear the filter or try another keyword.'
//               }
//             />
//           )}
//         </section>
//       )}

//       {draftItem ? (
//         <AddMovieDialog
//           item={draftItem}
//           onClose={closeAddDialog}
//           onSubmit={handleAddMovie}
//           isSaving={isSaving}
//         />
//       ) : null}

//       <AlertDialog open={!!movieToDelete} onOpenChange={(open) => !open && setMovieToDelete(null)}>
//         <AlertDialogContent>
//           <AlertDialogHeader>
//             <AlertDialogTitle>Remove this movie?</AlertDialogTitle>
//             <AlertDialogDescription>
//               &ldquo;{movieToDelete?.title}&rdquo; will be removed from your catalogue and will no longer appear on your site. This cannot be undone.
//             </AlertDialogDescription>
//           </AlertDialogHeader>
//           <AlertDialogFooter>
//             <AlertDialogCancel>Cancel</AlertDialogCancel>
//             <AlertDialogAction
//               onClick={handleDeleteMovie}
//               className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
//             >
//               Remove
//             </AlertDialogAction>
//           </AlertDialogFooter>
//         </AlertDialogContent>
//       </AlertDialog>
//     </div>
//   );
// }

// function StatCard({ label, value }: { label: string; value: number }) {
//   return (
//     <div className="rounded-lg border border-border bg-card px-4 py-3">
//       <p className="text-2xl font-bold leading-none">{value}</p>
//       <p className="mt-1 text-base text-muted-foreground">{label}</p>
//     </div>
//   );
// }

// function TabButton({
//   active,
//   onClick,
//   children,
// }: {
//   active: boolean;
//   onClick: () => void;
//   children: React.ReactNode;
// }) {
//   return (
//     <button
//       type="button"
//       onClick={onClick}
//       className={`rounded-md px-4 py-2 text-base font-medium transition-colors ${active ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
//         }`}
//     >
//       {children}
//     </button>
//   );
// }

// function EmptyState({
//   icon: Icon,
//   title,
//   description,
// }: {
//   icon: typeof Search;
//   title: string;
//   description: string;
// }) {
//   return (
//     <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-16 text-center">
//       <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-muted">
//         <Icon className="h-7 w-7 text-muted-foreground" />
//       </div>
//       <h3 className="text-lg font-semibold">{title}</h3>
//       <p className="mt-1 max-w-md text-base text-muted-foreground">{description}</p>
//     </div>
//   );
// }

// function MovieCard({ movie, onDelete }: { movie: MovieRow; onDelete: () => void }) {
//   return (
//     <div className="group relative overflow-hidden rounded-lg border border-border bg-card">
//       <div className="relative aspect-[2/3] overflow-hidden bg-muted">
//         {/* eslint-disable-next-line @next/next/no-img-element */}
//         <img
//           src={movie.poster_path}
//           alt={movie.title}
//           className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
//           loading="lazy"
//         />
//         <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
//         <div className="absolute right-2 top-2 flex flex-col gap-1">
//           {movie.featured && <Badge className="bg-amber-500 text-white hover:bg-amber-500">Featured</Badge>}
//           {movie.trending && <Badge className="bg-sky-500 text-white hover:bg-sky-500">Trending</Badge>}
//         </div>
//         <div className="absolute bottom-0 left-0 right-0 p-3 text-white">
//           <div className="mb-1 flex items-center gap-1 text-base">
//             <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
//             <span>{Number(movie.rating).toFixed(1)}</span>
//             <span className="text-white/60">·</span>
//             <span>{movie.release_year}</span>
//           </div>
//           <h3 className="line-clamp-2 text-base font-semibold leading-snug">{movie.title}</h3>
//           <p className="mt-1 line-clamp-1 text-base text-white/70">{movie.genres.join(', ')}</p>
//         </div>
//       </div>
//       <div className="flex items-center justify-between p-2">
//         <Badge variant="outline" className="capitalize">
//           {movie.status}
//         </Badge>
//         <Button
//           size="sm"
//           variant="ghost"
//           className="h-8 w-8 p-0 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
//           onClick={onDelete}
//           aria-label={`Remove ${movie.title}`}
//         >
//           <Trash2 className="h-4 w-4" />
//         </Button>
//       </div>
//     </div>
//   );
// }

// interface AddFormState {
//   title: string;
//   slug: string;
//   overview: string;
//   tagline: string;
//   poster_path: string;
//   backdrop_path: string;
//   release_date: string;
//   runtime: string;
//   genres: string[];
//   rating: string;
//   vote_count: string;
//   language: string;
//   country: string;
//   studio: string;
//   director: string;
//   writers: string;
//   keywords: string;
//   age_rating: string;
//   status: Movie['status'];
//   featured: boolean;
//   trending: boolean;
//   award_winning: boolean;
//   family_friendly: boolean;
//   classic: boolean;
// }

// function AddMovieDialog({
//   item,
//   onClose,
//   onSubmit,
//   isSaving,
// }: {
//   item: YouTubeSearchItem;
//   onClose: () => void;
//   onSubmit: (values: MovieInsert) => Promise<void>;
//   isSaving: boolean;
// }) {

//   const [form, setForm] = useState<AddFormState>({
//     title: item.title.replace(/\s*[-–|]\s*official.*$/i, '').replace(/\(.*?\)/g, '').trim() || item.title,
//     slug: '',
//     overview: item.description.slice(0, 600),
//     tagline: '',
//     poster_path: `https://i.ytimg.com/vi/${item.id}/sddefault.jpg`,
//     backdrop_path: `https://i.ytimg.com/vi/${item.id}/sddefault.jpg`,
//     release_date: new Date().toISOString().slice(0, 10),
//     runtime: '0',
//     genres: [] as string[],
//     rating: '0',
//     vote_count: '0',
//     language: 'en',
//     country: 'US',
//     studio: item.channelTitle,
//     director: '',
//     writers: '',
//     keywords: '',
//     age_rating: '',
//     status: 'released',
//     featured: false,
//     trending: false,
//     award_winning: false,
//     family_friendly: false,
//     classic: false,
//   });

//   useEffect(() => {
//     setForm((prev) => ({ ...prev, slug: slugify(prev.title || item.title) }));
//   }, [item.title]);

//   const update = <K extends keyof AddFormState>(key: K, value: AddFormState[K]) => {
//     setForm((prev) => {
//       const next = { ...prev, [key]: value };
//       if (key === 'title') {
//         next.slug = slugify(value as string);
//       }
//       return next;
//     });
//   };

//   const handleSubmit = (e: React.FormEvent) => {
//     e.preventDefault();

//     // Support both API/result formats
//     const youtubeVideoId =
//       item.videoId?.trim() ||
//       item.id?.trim() ||
//       '';

//     if (!youtubeVideoId) {
//       console.error('No YouTube video ID found:', item);
//       toast.error('Could not find YouTube video ID.');
//       return;
//     }

//     const releaseDate =
//       form.release_date || new Date().toISOString().slice(0, 10);

//     const releaseYear =
//       parseInt(form.release_date.slice(0, 4), 10) ||
//       new Date().getFullYear();

//     const values: MovieInsert = {
//       id: makeMovieId(form.title || item.title),
//       title: form.title.trim() || item.title,
//       slug: form.slug || slugify(form.title || item.title),
//       overview: form.overview.trim(),
//       tagline: form.tagline.trim() || '',

//       poster_path: `https://i.ytimg.com/vi/${youtubeVideoId}/sddefault.jpg`,
//       backdrop_path: `https://i.ytimg.com/vi/${youtubeVideoId}/sddefault.jpg`,

//       release_date: releaseDate,
//       runtime: Math.max(0, parseInt(form.runtime, 10) || 0),
//       genres: form.genres,
//       rating: Math.min(10, Math.max(0, parseFloat(form.rating) || 0)),
//       vote_count: Math.max(0, parseInt(form.vote_count, 10) || 0),

//       language: form.language.trim() || 'en',
//       country: form.country.trim() || 'US',
//       studio: form.studio.trim(),
//       director: form.director.trim(),

//       writers: form.writers
//         .split(',')
//         .map((w) => w.trim())
//         .filter(Boolean),

//       cast_members: [],

//       keywords: form.keywords
//         .split(',')
//         .map((k) => k.trim())
//         .filter(Boolean),

//       age_rating: form.age_rating.trim() || '',

//       // ✅ Always the normalized YouTube ID
//       youtube_video_id: youtubeVideoId,
//       youtube_channel: item.channelTitle,
//       youtube_title: item.title,
//       youtube_thumbnail: item.thumbnail,

//       status: form.status,
//       featured: form.featured,
//       trending: form.trending,
//       award_winning: form.award_winning,
//       family_friendly: form.family_friendly,
//       classic: form.classic,
//       release_year: releaseYear,
//     };

//     onSubmit(values);
//   };

//   return (
//     <Dialog open onOpenChange={(open) => !open && onClose()}>
//       <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
//         <DialogHeader>
//           <DialogTitle className="flex items-center gap-2">
//             <Youtube className="h-5 w-5 text-red-500" /> Add movie to catalogue
//           </DialogTitle>
//           <DialogDescription>
//             Review the YouTube details and fill in the catalogue fields. The video ID, channel, and thumbnail are locked from the search result.
//           </DialogDescription>
//         </DialogHeader>

//         <form onSubmit={handleSubmit} className="space-y-5">
//           <div className="overflow-hidden rounded-lg border border-border">
//             <div className="relative aspect-video bg-muted">
//               <iframe
//                 src={`https://www.youtube.com/embed/${item.videoId || item.id}?rel=0`}
//                 title={item.title}
//                 className="absolute inset-0 h-full w-full"
//                 allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
//                 allowFullScreen
//               />
//             </div>
//           </div>

//           <div className="grid gap-4 sm:grid-cols-2">
//             <Field label="Title" required>
//               <Input value={form.title} onChange={(e) => update('title', e.target.value)} required />
//             </Field>
//             <Field label="Slug" required>
//               <Input value={form.slug} onChange={(e) => update('slug', e.target.value)} required />
//             </Field>
//           </div>

//           <Field label="Overview">
//             <Textarea
//               value={form.overview}
//               onChange={(e) => update('overview', e.target.value)}
//               rows={3}
//             />
//           </Field>

//           <div className="grid gap-4 sm:grid-cols-2">
//             <Field label="Tagline">
//               <Input value={form.tagline} onChange={(e) => update('tagline', e.target.value)} />
//             </Field>
//             <Field label="Age rating">
//               <Input value={form.age_rating} onChange={(e) => update('age_rating', e.target.value)} placeholder="PG, PG-13, R..." />
//             </Field>
//           </div>

//           <div className="grid gap-4 sm:grid-cols-2">
//             <Field label="Poster URL">
//               <Input value={form.poster_path} onChange={(e) => update('poster_path', e.target.value)} />
//             </Field>
//             <Field label="Backdrop URL">
//               <Input value={form.backdrop_path} onChange={(e) => update('backdrop_path', e.target.value)} />
//             </Field>
//           </div>

//           <div className="grid gap-4 sm:grid-cols-3">
//             <Field label="Release date">
//               <Input type="date" value={form.release_date} onChange={(e) => update('release_date', e.target.value)} />
//             </Field>
//             <Field label="Runtime (min)">
//               <Input type="number" min="0" value={form.runtime} onChange={(e) => update('runtime', e.target.value)} />
//             </Field>
//             <Field label="Status">
//               <Select value={form.status} onValueChange={(v) => update('status', v as Movie['status'])}>
//                 <SelectTrigger>
//                   <SelectValue />
//                 </SelectTrigger>
//                 <SelectContent>
//                   {STATUS_OPTIONS.map((opt) => (
//                     <SelectItem key={opt.value} value={opt.value}>
//                       {opt.label}
//                     </SelectItem>
//                   ))}
//                 </SelectContent>
//               </Select>
//             </Field>
//           </div>

//           <div className="grid gap-4 sm:grid-cols-3">
//             <Field label="Rating (0–10)">
//               <Input type="number" step="0.1" min="0" max="10" value={form.rating} onChange={(e) => update('rating', e.target.value)} />
//             </Field>
//             <Field label="Vote count">
//               <Input type="number" min="0" value={form.vote_count} onChange={(e) => update('vote_count', e.target.value)} />
//             </Field>
//             <Field label="Genres">
//               <Popover>
//                 <PopoverTrigger asChild>
//                   <Button type="button" variant="outline" className="w-full justify-between font-normal" > {form.genres.length > 0 ? form.genres?.join(', ') : 'Select genres'}
//                     <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" /> </Button>
//                 </PopoverTrigger>
//                 <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-2" align="start" > <div className="max-h-64 overflow-y-auto"> {GENRES.map((genre) => { const selected = form.genres.includes(genre); return (<label key={genre} className="flex cursor-pointer items-center gap-3 rounded-md px-3 py-2 hover:bg-muted" > <Checkbox checked={selected} onCheckedChange={(checked) => { const newGenres = checked ? [...form.genres, genre] : form.genres.filter((g) => g !== genre); update('genres', newGenres); }} /> <span className="text-base">{genre}</span> {selected && (<Check className="ml-auto h-4 w-4" />)} </label>); })} </div> </PopoverContent> </Popover> </Field>
//           </div>

//           <div className="grid gap-4 sm:grid-cols-2">
//             <Field label="Director">
//               <Input value={form.director} onChange={(e) => update('director', e.target.value)} />
//             </Field>
//             <Field label="Writers (comma separated)">
//               <Input value={form.writers} onChange={(e) => update('writers', e.target.value)} />
//             </Field>
//           </div>

//           <div className="grid gap-4 sm:grid-cols-3">
//             <Field label="Studio">
//               <Input value={form.studio} onChange={(e) => update('studio', e.target.value)} />
//             </Field>
//             <Field label="Language">
//               <Input value={form.language} onChange={(e) => update('language', e.target.value)} placeholder="en, ja..." />
//             </Field>
//             <Field label="Country">
//               <Input value={form.country} onChange={(e) => update('country', e.target.value)} placeholder="US, JP..." />
//             </Field>
//           </div>

//           <Field label="Keywords (comma separated)">
//             <Input value={form.keywords} onChange={(e) => update('keywords', e.target.value)} />
//           </Field>

//           <div className="rounded-lg border border-border bg-muted/40 p-4">
//             <p className="mb-3 text-base font-medium">Badges &amp; collections</p>
//             <div className="grid gap-3 sm:grid-cols-2">
//               {FEATURE_FLAGS.map(({ key, label, icon: Icon }) => (
//                 <div key={key} className="flex items-center justify-between">
//                   <Label htmlFor={key} className="flex items-center gap-2 text-base font-normal">
//                     <Icon className="h-4 w-4 text-muted-foreground" />
//                     {label}
//                   </Label>
//                   <Switch
//                     id={key}
//                     checked={form[key]}
//                     onCheckedChange={(checked) => update(key, checked)}
//                   />
//                 </div>
//               ))}
//             </div>
//           </div>

//           <DialogFooter className="gap-2">
//             <Button type="button" variant="outline" onClick={onClose} disabled={isSaving}>
//               <X className="mr-2 h-4 w-4" /> Cancel
//             </Button>
//             <Button type="submit" disabled={isSaving}>
//               {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />}
//               Add to catalogue
//             </Button>
//           </DialogFooter>
//         </form>
//       </DialogContent>
//     </Dialog>
//   );
// }

// function Field({
//   label,
//   required,
//   children,
// }: {
//   label: string;
//   required?: boolean;
//   children: React.ReactNode;
// }) {
//   return (
//     <div className="space-y-1.5">
//       <Label className="text-base font-medium text-muted-foreground">
//         {label} {required && <span className="text-destructive">*</span>}
//       </Label>
//       {children}
//     </div>
//   );
// }
