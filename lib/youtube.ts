import type {
  YouTubeSearchResponse,
} from './types';

export interface YouTubeSearchResult extends YouTubeSearchResponse {
  existingVideoIds: string[];
}

async function request<T = any>(
  endpoint: string,
  params: Record<string, string | number> = {}
): Promise<T> {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    searchParams.set(key, String(value));
  });

  const query = searchParams.toString();

  const response = await fetch(
    `/api/youtube/${endpoint}${query ? `?${query}` : ''}`,
    {
      method: 'GET',
      cache: 'no-store',
    }
  );

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      data?.error ||
        `YouTube request failed (${response.status})`
    );
  }

  return data;
}

/**
 * Search YouTube for a movie/trailer.
 */
export async function searchYouTube(
  query: string,
  maxResults = 12
): Promise<YouTubeSearchResult> {
  if (!query.trim()) {
    throw new Error('Search query cannot be empty.');
  }

  const data = await request('/search', {
    q: query.trim(),
    maxResults: Math.min(Math.max(maxResults, 1), 50),
  });

  return {
    results: data.results ?? [],
    totalResults: data.totalResults ?? 0,
    existingVideoIds: data.existingVideoIds ?? [],
  };
}

/**
 * Get latest animation movies.
 */
export async function getLatestMovies(
  maxResults = 20
): Promise<YouTubeSearchResult> {
  const data = await request('/latest-movies', {
    maxResults: Math.min(Math.max(maxResults, 1), 50),
  });

  return {
    results: data.results ?? [],
    totalResults: data.totalResults ?? 0,
    existingVideoIds: data.existingVideoIds ?? [],
  };
}

/**
 * Get latest animation movie trailers.
 */
export async function getLatestTrailers(
  maxResults = 20
): Promise<YouTubeSearchResult> {
  const data = await request('/latest-trailers', {
    maxResults: Math.min(Math.max(maxResults, 1), 50),
  });

  return {
    results: data.results ?? [],
    totalResults: data.totalResults ?? 0,
    existingVideoIds: data.existingVideoIds ?? [],
  };
}

/**
 * Find a trailer for a specific movie.
 */
export async function getMovieTrailer(
  movieTitle: string
) {
  if (!movieTitle.trim()) {
    return null;
  }

  const data = await request('/trailer', {
    q: movieTitle.trim(),
  });

  return data.results?.[0] ?? null;
}