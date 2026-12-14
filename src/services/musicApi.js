/**
 * Helusic music data service using the current saavn.dev documented server.
 * API docs: https://saavn.bycomsolutions.com/docs
 */
const configuredMusicBase = import.meta.env.VITE_SAAVN_API_BASE;
const configuredBackendBase = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
const API_BASE = (configuredMusicBase || `${configuredBackendBase.replace(/\/api\/?$/, '')}/api/music`).replace(/\/$/, '');
const CACHE_PREFIX = 'helusicSaavnCache:';
const CACHE_TTL = 3 * 60 * 1000;

function readCache(key, allowExpired = false) {
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + key);
    if (!raw) return null;
    const entry = JSON.parse(raw);
    if (!allowExpired && Date.now() - entry.savedAt > CACHE_TTL) return null;
    return entry.data;
  } catch { return null; }
}

function writeCache(key, data) {
  try { localStorage.setItem(CACHE_PREFIX + key, JSON.stringify({ savedAt: Date.now(), data })); }
  catch { /* Storage can be full/disabled; API still works. */ }
}

async function requestJson(path, { cacheKey, retries = 2, timeoutMs = 12000 } = {}) {
  const cached = cacheKey ? readCache(cacheKey) : null;
  if (cached) return cached;
  let lastError;

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(`${API_BASE}${path}`, {
        signal: controller.signal,
        headers: { Accept: 'application/json' }
      });
      if (!response.ok) throw new Error(`Music API returned ${response.status}`);
      const json = await response.json();
      if (json?.success === false) throw new Error(json.message || 'Music API request failed');
      if (cacheKey) writeCache(cacheKey, json);
      return json;
    } catch (error) {
      lastError = error.name === 'AbortError' ? new Error('Music server took too long to respond.') : error;
      if (attempt < retries) await new Promise(resolve => setTimeout(resolve, 450 * (attempt + 1)));
    } finally {
      clearTimeout(timeout);
    }
  }

  const stale = cacheKey ? readCache(cacheKey, true) : null;
  if (stale) return stale;
  throw new Error(lastError?.message || 'Unable to connect to the music server. Please retry.');
}

function resultsFrom(json) {
  return json?.data?.results || json?.data?.songs || json?.results || [];
}

export async function searchSongs(query, page = 0, limit = 24) {
  const cleanQuery = String(query || '').trim();
  if (!cleanQuery) return [];
  const params = new URLSearchParams({ query: cleanQuery, page: String(page), limit: String(limit) });
  const cacheKey = `search-songs:${params.toString()}`;
  const json = await requestJson(`/search/songs?${params}`, { cacheKey });
  return resultsFrom(json);
}

export async function globalSearch(query) {
  const params = new URLSearchParams({ query: String(query || '').trim() });
  const json = await requestJson(`/search?${params}`, { cacheKey: `global-search:${params}` });
  return json?.data || {};
}

export async function searchAlbums(query, page = 0, limit = 10) {
  const params = new URLSearchParams({ query, page: String(page), limit: String(limit) });
  const json = await requestJson(`/search/albums?${params}`, { cacheKey: `search-albums:${params}` });
  return resultsFrom(json);
}

export async function searchArtists(query, page = 0, limit = 10) {
  const params = new URLSearchParams({ query, page: String(page), limit: String(limit) });
  const json = await requestJson(`/search/artists?${params}`, { cacheKey: `search-artists:${params}` });
  return resultsFrom(json);
}

export async function searchPlaylists(query, page = 0, limit = 10) {
  const params = new URLSearchParams({ query, page: String(page), limit: String(limit) });
  const json = await requestJson(`/search/playlists?${params}`, { cacheKey: `search-playlists:${params}` });
  return resultsFrom(json);
}

export async function getSongDetails(id) {
  const json = await requestJson(`/songs/${encodeURIComponent(id)}`, { cacheKey: `song:${id}` });
  return json?.data?.[0] || json?.data || null;
}

export async function getSongSuggestions(id, limit = 10) {
  const params = new URLSearchParams({ limit: String(limit) });
  const json = await requestJson(`/songs/${encodeURIComponent(id)}/suggestions?${params}`, { cacheKey: `suggestions:${id}:${limit}` });
  return resultsFrom(json);
}

export function getSongImage(song) {
  const images = song?.image || song?.images || [];
  if (Array.isArray(images)) return images.find(item => item?.quality === '500x500')?.url || images.at(-1)?.url || images[2]?.url || images[1]?.url || images[0]?.url || '';
  return images?.url || song?.imageUrl || song?.thumbnail || '';
}

export function getArtistName(song) {
  const primary = song?.artists?.primary || song?.artist?.primary || song?.artists || [];
  if (Array.isArray(primary)) return primary.map(artist => artist?.name).filter(Boolean).join(', ') || song?.primaryArtists || 'Unknown Artist';
  return song?.primaryArtists || 'Unknown Artist';
}

export function getAudioUrl(song, quality = '320kbps') {
  const links = song?.downloadUrl || song?.downloadUrls || song?.media_url || [];
  if (typeof links === 'string') return links;
  if (!Array.isArray(links)) return links?.url || '';
  const exact = links.find(item => item?.quality === quality || item?.bitrate === quality);
  const selected = exact || links.find(item => item?.quality === '160kbps') || links.at(-1);
  return typeof selected === 'string' ? selected : selected?.url || '';
}

export function normalizeSong(song) {
  return {
    ...song,
    id: song?.id || song?.songId || song?.trackId,
    title: song?.name || song?.title || 'Unknown title',
    primaryArtists: getArtistName(song),
    imageUrl: getSongImage(song),
    audioUrl: getAudioUrl(song)
  };
}
