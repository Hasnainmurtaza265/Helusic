import SongCard from '../SongCard/SongCard';
import './SongGrid.css';
export default function SongGrid({ songs, loading, error, currentSong, favorites, onPlay, onFavorite, onDownloaded, onShare, emptyText, isLoggedIn, onRequireLogin }) {
  if (loading) return <div className="grid-state"><span className="loader"/>Finding your music...</div>;
  if (error) return <div className="grid-state error-state">{error}</div>;
  if (!songs.length) return <div className="grid-state">{emptyText || 'No songs here yet. Search for something you love.'}</div>;
  return <div className="songs-grid">{songs.map((song) => <SongCard key={song.id} song={song} active={currentSong?.id === song.id} favorite={favorites.some((item) => item.id === song.id)} onPlay={onPlay} onShare={onShare} onFavorite={onFavorite} onDownloaded={onDownloaded} isLoggedIn={isLoggedIn} onRequireLogin={onRequireLogin}/>)}</div>;
}
