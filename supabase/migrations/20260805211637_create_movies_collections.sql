/*
# Create movies and collections tables (single-tenant, no auth)

1. New Tables
- `movies`: curated animated movie records with full metadata,
  cast (JSONB column `cast_members` since `cast` is reserved), genres (text[]),
  keywords (text[]), YouTube trailer info, and boolean flags for
  featured/trending/award_winning/family_friendly/classic.
- `collections`: editorial curated groupings (slug, title, description,
  cover image, ordered movie_ids array).
2. New Function
- `get_genre_counts()`: aggregates genres across movies, returns each with
  slug and movie count.
3. Security
- RLS enabled on both tables. Single-tenant public site (no sign-in):
  all CRUD intentionally open to anon + authenticated.
*/

CREATE TABLE IF NOT EXISTS movies (
  id text PRIMARY KEY,
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  overview text NOT NULL DEFAULT '',
  tagline text,
  poster_path text NOT NULL,
  backdrop_path text NOT NULL,
  release_date date NOT NULL,
  runtime integer NOT NULL DEFAULT 0,
  genres text[] NOT NULL DEFAULT '{}',
  rating numeric(3,1) NOT NULL DEFAULT 0,
  vote_count integer NOT NULL DEFAULT 0,
  language text NOT NULL DEFAULT 'en',
  country text NOT NULL DEFAULT 'US',
  studio text NOT NULL DEFAULT '',
  director text NOT NULL DEFAULT '',
  writers text[] NOT NULL DEFAULT '{}',
  cast_members jsonb NOT NULL DEFAULT '[]'::jsonb,
  keywords text[] NOT NULL DEFAULT '{}',
  age_rating text,
  youtube_video_id text NOT NULL DEFAULT '',
  youtube_channel text NOT NULL DEFAULT '',
  youtube_title text NOT NULL DEFAULT '',
  youtube_thumbnail text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'released',
  featured boolean NOT NULL DEFAULT false,
  trending boolean NOT NULL DEFAULT false,
  award_winning boolean NOT NULL DEFAULT false,
  family_friendly boolean NOT NULL DEFAULT false,
  classic boolean NOT NULL DEFAULT false,
  release_year integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS movies_slug_idx ON movies (slug);
CREATE INDEX IF NOT EXISTS movies_trending_idx ON movies (trending);
CREATE INDEX IF NOT EXISTS movies_featured_idx ON movies (featured);
CREATE INDEX IF NOT EXISTS movies_rating_idx ON movies (rating DESC);
CREATE INDEX IF NOT EXISTS movies_release_date_idx ON movies (release_date DESC);
CREATE INDEX IF NOT EXISTS movies_genres_idx ON movies USING gin (genres);
CREATE INDEX IF NOT EXISTS movies_status_idx ON movies (status);
CREATE INDEX IF NOT EXISTS movies_release_year_idx ON movies (release_year);

ALTER TABLE movies ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_movies" ON movies;
CREATE POLICY "anon_select_movies" ON movies FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_movies" ON movies;
CREATE POLICY "anon_insert_movies" ON movies FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_movies" ON movies;
CREATE POLICY "anon_update_movies" ON movies FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_movies" ON movies;
CREATE POLICY "anon_delete_movies" ON movies FOR DELETE
  TO anon, authenticated USING (true);

CREATE TABLE IF NOT EXISTS collections (
  id text PRIMARY KEY,
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  cover_path text NOT NULL DEFAULT '',
  movie_ids text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS collections_slug_idx ON collections (slug);

ALTER TABLE collections ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_collections" ON collections;
CREATE POLICY "anon_select_collections" ON collections FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_collections" ON collections;
CREATE POLICY "anon_insert_collections" ON collections FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_collections" ON collections;
CREATE POLICY "anon_update_collections" ON collections FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_collections" ON collections;
CREATE POLICY "anon_delete_collections" ON collections FOR DELETE
  TO anon, authenticated USING (true);

CREATE OR REPLACE FUNCTION get_genre_counts()
RETURNS TABLE (slug text, name text, description text, movie_count bigint)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  WITH genre_rows AS (
    SELECT unnest(genres) AS genre_name FROM movies
  ),
  counts AS (
    SELECT genre_name, count(*) AS cnt
    FROM genre_rows
    GROUP BY genre_name
  )
  SELECT
    lower(replace(genre_name, ' ', '-')) AS slug,
    genre_name AS name,
    ''::text AS description,
    cnt AS movie_count
  FROM counts
  ORDER BY cnt DESC;
$$;

GRANT EXECUTE ON FUNCTION get_genre_counts() TO anon, authenticated;
