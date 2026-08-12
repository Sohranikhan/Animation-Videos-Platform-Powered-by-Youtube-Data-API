const fs = require('fs');

let src = fs.readFileSync('./lib/seed-data.ts', 'utf8');

// Strip the interface and type-only constructs
src = src.replace(/export interface SeedMovie[\s\S]*?\n\}\n/, '');
src = src.replace(/export const SEED_MOVIES:\s*SeedMovie\[\]\s*=/, 'const SEED_MOVIES =');
// Strip the original P/B/YT definitions (they'll be re-provided by our prefix)
src = src.replace(/const P = \(path: string\) =>[\s\S]*?;\n/, '');
src = src.replace(/const B = \(path: string\) =>[\s\S]*?;\n/, '');
src = src.replace(/const YT = \(id: string\) =>[\s\S]*?;\n/, '');

// Provide the helper functions
const prefix = `
const P = (path) => 'https://image.tmdb.org/t/p/w500' + path;
const B = (path) => 'https://image.tmdb.org/t/p/w1280' + path;
const YT = (id) => 'https://i.ytimg.com/vi/' + id + '/maxresdefault.jpg';
`;

// Evaluate
const fn = new Function(prefix + src + '\nreturn SEED_MOVIES;');
const movies = fn();

function sqlEscape(v) {
  if (v === null || v === undefined) return 'NULL';
  return "'" + String(v).replace(/'/g, "''") + "'";
}

function arrEscape(arr) {
  if (!arr || arr.length === 0) return "'{}'";
  return "ARRAY[" + arr.map((v) => sqlEscape(v)).join(',') + "]::text[]";
}

const rows = movies.map((m) => {
  const castJson = JSON.stringify(m.cast_members || []).replace(/'/g, "''");
  return `(
    ${sqlEscape(m.id)}, ${sqlEscape(m.title)}, ${sqlEscape(m.slug)}, ${sqlEscape(m.overview)},
    ${sqlEscape(m.tagline || null)}, ${sqlEscape(m.poster_path)}, ${sqlEscape(m.backdrop_path)},
    ${sqlEscape(m.release_date)}, ${m.runtime}, ${arrEscape(m.genres)}, ${m.rating},
    ${m.vote_count}, ${sqlEscape(m.language)}, ${sqlEscape(m.country)}, ${sqlEscape(m.studio)},
    ${sqlEscape(m.director)}, ${arrEscape(m.writers)}, '${castJson}'::jsonb,
    ${arrEscape(m.keywords)}, ${sqlEscape(m.age_rating || null)},
    ${sqlEscape(m.youtube_video_id)}, ${sqlEscape(m.youtube_channel)},
    ${sqlEscape(m.youtube_title)}, ${sqlEscape(m.youtube_thumbnail)},
    ${sqlEscape(m.status)}, ${m.featured}, ${m.trending}, ${m.award_winning},
    ${m.family_friendly}, ${m.classic}, ${m.release_year}
  )`;
});

const sql = `INSERT INTO movies (
  id, title, slug, overview, tagline, poster_path, backdrop_path,
  release_date, runtime, genres, rating, vote_count, language, country,
  studio, director, writers, cast_members, keywords, age_rating,
  youtube_video_id, youtube_channel, youtube_title, youtube_thumbnail,
  status, featured, trending, award_winning, family_friendly, classic, release_year
) VALUES
${rows.join(',\n')}
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  slug = EXCLUDED.slug,
  overview = EXCLUDED.overview,
  tagline = EXCLUDED.tagline,
  poster_path = EXCLUDED.poster_path,
  backdrop_path = EXCLUDED.backdrop_path,
  release_date = EXCLUDED.release_date,
  runtime = EXCLUDED.runtime,
  genres = EXCLUDED.genres,
  rating = EXCLUDED.rating,
  vote_count = EXCLUDED.vote_count,
  language = EXCLUDED.language,
  country = EXCLUDED.country,
  studio = EXCLUDED.studio,
  director = EXCLUDED.director,
  writers = EXCLUDED.writers,
  cast_members = EXCLUDED.cast_members,
  keywords = EXCLUDED.keywords,
  age_rating = EXCLUDED.age_rating,
  youtube_video_id = EXCLUDED.youtube_video_id,
  youtube_channel = EXCLUDED.youtube_channel,
  youtube_title = EXCLUDED.youtube_title,
  youtube_thumbnail = EXCLUDED.youtube_thumbnail,
  status = EXCLUDED.status,
  featured = EXCLUDED.featured,
  trending = EXCLUDED.trending,
  award_winning = EXCLUDED.award_winning,
  family_friendly = EXCLUDED.family_friendly,
  classic = EXCLUDED.classic,
  release_year = EXCLUDED.release_year,
  updated_at = now();
`;

fs.writeFileSync('/tmp/seed_movies.sql', sql);
