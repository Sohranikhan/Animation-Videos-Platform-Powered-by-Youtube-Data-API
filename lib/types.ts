export type MovieStatus = 'released' | 'upcoming' | 'rumored';

export interface CastMember {
  name: string;
  character: string;
  role?: 'voice' | 'live';
  photo?: string;
}

export interface Movie {
  id: string;
  title: string;
  slug: string;
  overview: string;
  tagline?: string;
  poster_path: string;
  backdrop_path: string;
  release_date: string;
  runtime: number;
  genres: string[];
  rating: number;
  vote_count: number;
  language: string;
  country: string;
  studio: string;
  director: string;
  writers: string[];
  cast_members: CastMember[];
  keywords: string[];
  age_rating?: string;
  youtube_video_id: string;
  youtube_channel: string;
  youtube_title: string;
  youtube_thumbnail: string;
  status: MovieStatus;
  featured: boolean;
  trending: boolean;
  award_winning: boolean;
  family_friendly: boolean;
  classic: boolean;
  release_year: number;
  created_at: string;
  updated_at: string;
}

export interface Collection {
  id: string;
  slug: string;
  title: string;
  description: string;
  cover_path: string;
  movie_ids: string[];
  created_at: string;
}

export interface GenreInfo {
  slug: string;
  name: string;
  description: string;
  movie_count: number;
}

export interface MovieFilters {
  query?: string;
  genres?: string[];
  yearMin?: number;
  yearMax?: number;
  ratingMin?: number;
  language?: string;
  runtimeMax?: number;
  studio?: string;
  sortBy?: 'popularity' | 'rating' | 'newest' | 'oldest' | 'title';
}


export interface YouTubeSearchItem {
  id?: string;
  videoId?: string;
  title: string;
  description: string;
  channelTitle: string;
  thumbnail: string;
  publishedAt: string;
}

export interface YouTubeSearchResponse {
  results: YouTubeSearchItem[];
  totalResults: number;
}
