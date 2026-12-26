const API_BASE = (process.env.SAAVN_API_BASE || process.env.VITE_SAAVN_API_BASE || 'https://saavn.bycomsolutions.com').replace(/\\/$/, '');
const SITE_URL = 'https://helusic.vercel.app';

function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
}

function songImage(song) {
  const images = song?.image || song?.images || [];
  if (Array.isArray(images)) {
    return images.find(item => item?.quality === '500x500')?.url ||
      images.at(-1)?.url || images[2]?.url || images[1]?.url || images[0]?.url || '';
  }
  return images?.url || song?.imageUrl || song?.thumbnail || '';
}

function artistName(song) {
  const artists = song?.artists?.primary || song?.artist?.primary || [];
  if (Array.isArray(artists) && artists.length) return artists.map(item => item?.name).filter(Boolean).join(', ');
  return song?.primaryArtists || song?.artist || 'Unknown artist';
}

export default async function handler(req, res) {
  const id = String(req.query?.id || '').trim();
  if (!id || id.length > 180) {
    res.status(400).send('Missing or invalid song id');
    return;
  }

  const canonicalUrl = SITE_URL + '/song/' + encodeURIComponent(id);
  let song = null;
  try {
    const response = await fetch(API_BASE + '/api/songs/' + encodeURIComponent(id), {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(9000)
    });
    if (response.ok) {
      const payload = await response.json();
      song = payload?.data?.[0] || payload?.data || null;
    }
  } catch (error) {
    console.error('Song preview metadata lookup failed:', error.message);
  }

  const title = song?.name || song?.title || 'Listen to music on Helusic';
  const artist = artistName(song);
  const description = song
    ? 'Listen to ' + title + ' by ' + artist + ' on Helusic. Your music, your vibe.'
    : 'Discover and stream music on Helusic. Your music, your vibe.';
  const image = songImage(song) || SITE_URL + '/og-image.jpeg';
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)} — ${escapeHtml(artist)} | Helusic</title>
<meta name="description" content="${escapeHtml(description)}">
<meta property="og:type" content="music.song">
<meta property="og:site_name" content="Helusic">
<meta property="og:url" content="${escapeHtml(canonicalUrl)}">
<meta property="og:title" content="${escapeHtml(title)}">
<meta property="og:description" content="${escapeHtml(description)}">
<meta property="og:image" content="${escapeHtml(image)}">
<meta property="og:image:alt" content="${escapeHtml(title)} cover art">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escapeHtml(title)} — Helusic">
<meta name="twitter:description" content="${escapeHtml(description)}">
<meta name="twitter:image" content="${escapeHtml(image)}">
<meta name="theme-color" content="#f4f8ff">
</head>
<body>
<main><h1>${escapeHtml(title)}</h1><p>${escapeHtml(artist)} · Helusic</p><p>Opening song on Helusic…</p><a href="/?helusicSong=${encodeURIComponent(id)}">Open song</a></main>
<script>window.location.replace('/?helusicSong=' + encodeURIComponent(${JSON.stringify(id)}));</script>
</body>
</html>`;

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600');
  res.status(200).send(html);
}
