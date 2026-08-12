import { supabase } from './supabase';
import type {
  Movie,
  Collection,
  GenreInfo,
  MovieFilters,
} from './types';

function buildMovieSelect() {
  return `
    id, title, slug, overview, tagline, poster_path, backdrop_path,
    release_date, runtime, genres, rating, vote_count, language, country,
    studio, director, writers, cast_members, keywords, age_rating,
    youtube_video_id, youtube_channel, youtube_title, youtube_thumbnail,
    status, featured, trending, award_winning, family_friendly, classic,
    release_year, created_at, updated_at
  `;
}

function mapMovie(row: Record<string, unknown>): Movie {
  const { cast_members, ...rest } = row as Record<string, unknown>;
  return { ...(rest as object), cast_members: (cast_members as Movie['cast_members']) ?? [] } as Movie;
}

export async function getFeaturedMovie(): Promise<Movie | null> {
  const { data, error } = await supabase
    .from('movies')
    .select(buildMovieSelect())
    .eq('featured', true)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();


  if (error || !data) return null;

  return mapMovie(data as unknown as Record<string, unknown>);
}

export async function getMoviesBySection(
  section: 'trending' | 'popular' | 'latest' | 'upcoming' | 'award' | 'family' | 'classics' | 'recommended',
  limit = 18,
): Promise<Movie[]> {
  let query = supabase.from('movies').select(buildMovieSelect());

  switch (section) {
    case 'trending':
      query = query
        .eq('trending', true)
        .order('vote_count', { ascending: false })
        .order('created_at', { ascending: false }); // newest created first
      break;

    case 'popular':
      query = query
        .order('vote_count', { ascending: false })
        .order('created_at', { ascending: false });
      break;

    case 'latest':
      query = query
        .eq('status', 'released')
        .order('created_at', { ascending: false }); // newest added first
      break;

    case 'upcoming':
      query = query
        .in('status', ['upcoming', 'rumored'])
        .order('created_at', { ascending: false }); // or keep release_date if you prefer
      break;

    case 'award':
      query = query
        .eq('award_winning', true)
        .order('rating', { ascending: false })
        .order('created_at', { ascending: false });
      break;

    case 'family':
      query = query
        .eq('family_friendly', true)
        .order('rating', { ascending: false })
        .order('created_at', { ascending: false });
      break;

    case 'classics':
      query = query
        .eq('classic', true)
        .order('created_at', { ascending: false }); // or keep release_year if you want chronological
      break;

    case 'recommended':
      query = query
        .gte('rating', 8)
        .order('rating', { ascending: false })
        .order('created_at', { ascending: false });
      break;
  }

  const { data, error } = await query.limit(limit);

  if (error || !data) return [];

  return data.map((d) => mapMovie(d as unknown as Record<string, unknown>));
}

export async function getMovieBySlug(slug: string): Promise<Movie | null> {
  const { data, error } = await supabase
    .from('movies')
    .select(buildMovieSelect())
    .eq('slug', slug)
    .maybeSingle();
  if (error || !data) return null;
  return mapMovie(data as unknown as Record<string, unknown>);
}

export async function getSimilarMovies(movie: Movie, limit = 12): Promise<Movie[]> {
  const { data, error } = await supabase
    .from('movies')
    .select(buildMovieSelect())
    .neq('id', movie.id)
    .overlaps('genres', movie.genres)
    .order('rating', { ascending: false })
    .limit(limit);
  if (error || !data) return [];
  return data.map((d) => mapMovie(d as unknown as Record<string, unknown>));
}

export async function getMovies(
  filters: MovieFilters = {},
  page = 1,
  perPage = 24,
): Promise<{ movies: Movie[]; total: number }> {
  let query = supabase.from('movies').select(buildMovieSelect(), { count: 'exact' });

  if (filters.query) {
    query = query.or(
      `title.ilike.%${filters.query}%,overview.ilike.%${filters.query}%,studio.ilike.%${filters.query}%,director.ilike.%${filters.query}%`,
    );
  }
  if (filters.genres && filters.genres.length > 0) {
    query = query.overlaps('genres', filters.genres);
  }
  if (filters.yearMin) {
    query = query.gte('release_year', filters.yearMin);
  }
  if (filters.yearMax) {
    query = query.lte('release_year', filters.yearMax);
  }
  if (filters.ratingMin) {
    query = query.gte('rating', filters.ratingMin);
  }
  if (filters.language) {
    query = query.eq('language', filters.language);
  }
  if (filters.studio) {
    query = query.ilike('studio', `%${filters.studio}%`);
  }
  if (filters.runtimeMax) {
    query = query.lte('runtime', filters.runtimeMax);
  }

  switch (filters.sortBy) {
    case 'rating':
      query = query.order('rating', { ascending: false });
      break;
    case 'newest':
      query = query.order('release_date', { ascending: false });
      break;
    case 'oldest':
      query = query.order('release_date', { ascending: true });
      break;
    case 'title':
      query = query.order('title', { ascending: true });
      break;
    default:
      query = query.order('vote_count', { ascending: false });
  }

  const from = (page - 1) * perPage;
  const to = from + perPage - 1;
  const { data, error, count } = await query.range(from, to);
  if (error || !data) return { movies: [], total: 0 };
  return { movies: data.map((d) => mapMovie(d as unknown as Record<string, unknown>)), total: count ?? 0 };
}

export async function searchMovies(query: string, limit = 12): Promise<Movie[]> {
  if (!query.trim()) return [];
  const { data, error } = await supabase
    .from('movies')
    .select(buildMovieSelect())
    .or(
      `title.ilike.%${query}%,overview.ilike.%${query}%,studio.ilike.%${query}%,director.ilike.%${query}%,keywords.cs.{${query}}`,
    )
    .order('rating', { ascending: false })
    .limit(limit);
  if (error || !data) return [];
  return data.map((d) => mapMovie(d as unknown as Record<string, unknown>));
}

export async function getGenres(): Promise<GenreInfo[]> {
  const { data, error } = await supabase.rpc('get_genre_counts');
  if (error || !data) return [];
  return data as GenreInfo[];
}


export async function getMoviesByGenre(
  genreSlug: string,
  page = 1,
  perPage = 24,
): Promise<{
  movies: Movie[];
  total: number;
  genreName: string;
}> {
  const genreName = genreSlug
    .split('-')
    .map(
      (w) => w.charAt(0).toUpperCase() + w.slice(1)
    )
    .join(' ');

  const from = (page - 1) * perPage;
  const to = from + perPage - 1;

  const { data, error, count } = await supabase
    .from('movies')
    .select(buildMovieSelect(), {
      count: 'exact',
    })
    // PostgreSQL text[] contains this exact genre
    .contains('genres', [genreName])
    .order('rating', { ascending: false })
    .range(from, to);

  if (error) {
    console.error('getMoviesByGenre error:', error);

    return {
      movies: [],
      total: 0,
      genreName,
    };
  }

  return {
    movies: (data ?? []).map((d) =>
      mapMovie(d as unknown as Record<string, unknown>)
    ),
    total: count ?? 0,
    genreName,
  };
}


export async function getCollections(): Promise<Collection[]> {
  const { data, error } = await supabase
    .from('collections')
    .select('id, slug, title, description, cover_path, movie_ids, created_at')
    .order('created_at', { ascending: true });
  if (error || !data) return [];
  return data as Collection[];
}

export async function getCollectionBySlug(
  slug: string,
): Promise<{ collection: Collection | null; movies: Movie[] }> {
  const { data, error } = await supabase
    .from('collections')
    .select('id, slug, title, description, cover_path, movie_ids, created_at')
    .eq('slug', slug)
    .maybeSingle();
  if (error || !data) return { collection: null, movies: [] };
  const collection = data as Collection;
  if (!collection.movie_ids || collection.movie_ids.length === 0) {
    return { collection, movies: [] };
  }
  const { data: moviesData, error: moviesError } = await supabase
    .from('movies')
    .select(buildMovieSelect())
    .in('id', collection.movie_ids);
  if (moviesError || !moviesData) return { collection, movies: [] };
  const typedMovies = moviesData as unknown as Record<string, unknown>[];
  const ordered = collection.movie_ids
    .map((id) => typedMovies.find((m) => m.id === id))
    .filter(Boolean)
    .map((m) => mapMovie(m as Record<string, unknown>)) as unknown as Movie[];
  return { collection, movies: ordered };
}

export async function getTrailers(limit = 24): Promise<Movie[]> {
  const { data, error } = await supabase
    .from('movies')
    .select(buildMovieSelect())
    .not('youtube_video_id', 'is', null)
    .order('release_date', { ascending: false })
    .limit(limit);
  if (error || !data) return [];
  return data.map((d) => mapMovie(d as unknown as Record<string, unknown>));
}

export async function getAllMoviesForSitemap(): Promise<{ slug: string; updated_at: string }[]> {
   const { data, error } = await supabase
  .from('movies')
  .select('slug, updated_at');
    
  if (error || !data) return [];
  return data as { slug: string; updated_at: string }[];
}
