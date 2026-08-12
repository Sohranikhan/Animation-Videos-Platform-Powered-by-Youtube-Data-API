export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/['']/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');
}

export function makeMovieId(title: string): string {
  const base = slugify(title);
  return base.slice(0, 60) || `movie-${Date.now()}`;
}
