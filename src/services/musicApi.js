const API_BASE = 'https://saavn.bycomsolutions.com/api';

export async function searchSongs(query, page = 0, limit = 24) {
  const response = await fetch(`${API_BASE}/search/songs?query=${encodeURIComponent(query)}&page=${page}&limit=${limit}`);
  if (!response.ok) throw new Error('Search request failed. Please try again.');
  const result = await response.json();
  if (!result.success) throw new Error('No songs found for this search.');
  return result.data?.results || [];
}

export function getSongImage(song) {
  return song?.image?.[2]?.url || song?.image?.[1]?.url || song?.image?.[0]?.url || '';
}

export function getArtistName(song) {
  return song?.artists?.primary?.map((artist) => artist.name).join(', ') || 'Unknown Artist';
}

export function getAudioUrl(song, quality = '320kbps') {
  const links = song?.downloadUrl || [];
  const exact = links.find((item) => item.quality === quality);
  const selected = exact || links[links.length - 1];
  return typeof selected === 'string' ? selected : selected?.url || '';
}

export function normalizeSong(song) {
  return {
    ...song,
    title: song.name || 'Unknown title',
    primaryArtists: getArtistName(song),
    imageUrl: getSongImage(song),
    audioUrl: getAudioUrl(song),
  };
}
