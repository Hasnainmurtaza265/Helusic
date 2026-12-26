import DownloadButton from '../DownloadButton/DownloadButton';
import './SongCard.css';
export default function SongCard({ song, active, onPlay, favorite, onFavorite, onDownloaded, onShare, isLoggedIn, onRequireLogin }) {
  const image = song.imageUrl || song.image?.[2]?.url || song.image?.[1]?.url || song.image?.[0]?.url;
  const artist = song.primaryArtists || song.artists?.primary?.map((item) => item.name).join(', ') || 'Unknown artist';
  return <article className={`song-card ${active ? 'is-active' : ''}`}><div className="song-cover"><img src={image || '/og-image.jpeg'} alt={song.name} loading="lazy"/><button className="cover-play" onClick={() => onPlay(song)} aria-label={`Play ${song.name}`}>▶</button><div className="cover-tools"><button className="icon-button share-song-button" onClick={() => onShare?.(song)} aria-label="Share song" title="Share song">↗</button><button className="icon-button" onClick={() => isLoggedIn ? onFavorite(song) : onRequireLogin?.()} aria-label="Toggle favorite">{favorite ? '♥' : '♡'}</button><DownloadButton song={song} compact onDownloaded={onDownloaded} isLoggedIn={isLoggedIn} onRequireLogin={onRequireLogin}/></div></div><div className="song-meta"><h3 title={song.name}>{song.name}</h3><p title={artist}>{artist}</p></div></article>;
}
