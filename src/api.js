import { TMDB_KEY, REGION, bearerToken } from './config';
const BASE = 'https://api.themoviedb.org/3';
export const IMG = (p, s = 'w342') => (p ? `https://image.tmdb.org/t/p/${s}${p}` : null);
export const today = () => new Date().toISOString().slice(0, 10);
export const norm = (x, type) => ({
  id: x.id, type: type || x.media_type, title: x.title || x.name || 'Untitled',
  poster: x.poster_path, backdrop: x.backdrop_path, date: x.release_date || x.first_air_date || '',
  rating: x.vote_average || 0, overview: x.overview || '',
});
export const released = (x) => !!x.date && x.date <= today();

async function get(path, params = {}) {
  const q = new URLSearchParams({ api_key: TMDB_KEY, language: 'en-US', ...params }).toString();
  const res = await fetch(`${BASE}${path}?${q}` , {
    headers: {
        'Authorization': `Bearer ${bearerToken}` 
    },
  });
  if (!res.ok) throw new Error(res.status === 401 ? 'Invalid TMDB API key. Add yours in src/config.js' : `Network error (${res.status})`);
  return res.json();
}
const list = (r, type) => (r.results || []).map((x) => norm(x, type)).filter((x) => x.poster && released(x));

export async function fetchHome(type) {
  const t = today();
  const dateKey = type === 'movie' ? 'primary_release_date.lte' : 'first_air_date.lte';
  const [trend, pop, top, now] = await Promise.all([
    get(`/trending/${type}/week`),
    get(`/discover/${type}`, { sort_by: 'popularity.desc', [dateKey]: t, 'vote_count.gte': 50 }),
    get(`/${type}/top_rated`),
    get(type === 'movie' ? '/movie/now_playing' : '/tv/on_the_air'),
  ]);
  const trending = list(trend, type);
  return {
    hero: trending[0],
    rows: [
      { title: 'Trending this week', data: trending },
      { title: 'Popular', data: list(pop, type) },
      { title: type === 'movie' ? 'In theatres' : 'On air now', data: list(now, type) },
      { title: 'Top rated', data: list(top, type) },
    ].filter((r) => r.data.length),
  };
}
export async function searchAll(q) {
  const r = await get('/search/multi', { query: q, include_adult: 'false' });
  return (r.results || []).filter((x) => x.media_type === 'movie' || x.media_type === 'tv')
    .map((x) => norm(x)).filter((x) => x.poster && released(x));
}
export async function fetchDetail(type, id) {
  const r = await get(`/${type}/${id}`, { append_to_response: 'videos,recommendations,watch/providers' });
  const vids = (r.videos?.results || []).filter((v) => v.site === 'YouTube');
  const trailer = vids.find((v) => v.type === 'Trailer' && v.official) || vids.find((v) => v.type === 'Trailer') || vids[0];
  const prov = r['watch/providers']?.results?.[REGION] || {};
  return {
    ...norm(r, type), tagline: r.tagline, genres: (r.genres || []).map((g) => g.name),
    runtime: r.runtime || (r.episode_run_time && r.episode_run_time[0]) || null,
    seasons: (r.seasons || []).filter((s) => s.season_number > 0 && s.air_date && s.air_date <= today()),
    trailerKey: trailer?.key || null,
    providers: [...(prov.flatrate || []), ...(prov.rent || []), ...(prov.buy || [])]
      .filter((p, i, a) => a.findIndex((z) => z.provider_id === p.provider_id) === i),
    providerKinds: { stream: !!prov.flatrate, rent: !!prov.rent },
    similar: list(r.recommendations || {}, type),
  };
}
export async function fetchSeason(id, n) {
  const r = await get(`/tv/${id}/season/${n}`);
  return (r.episodes || []).filter((e) => e.air_date && e.air_date <= today());
}
export async function fetchTrailerKey(type, id) {
  const r = await get(`/${type}/${id}/videos`);
  const v = (r.results || []).filter((x) => x.site === 'YouTube');
  return (v.find((x) => x.type === 'Trailer') || v[0])?.key || null;
}
