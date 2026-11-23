import './Hero.css';
export default function Hero({ song, isPlaying, onToggle }) {
  return <section className="hero"><div className="hero-copy"><span className="eyebrow"><i/> YOUR SOUNDTRACK STARTS HERE</span><h1>{song?.title || 'Find your next\nfavorite song.'}</h1><p>{song?.primaryArtists || 'Search millions of tracks and play what you love.'}</p><button className="hero-play" onClick={onToggle} disabled={!song}>{isPlaying ? 'Ⅱ  Pause music' : '▶  Play music'}</button></div><div className="hero-art"><div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/><div className="art-disc">♫</div>{song?.imageUrl && <img src={song.imageUrl} alt={song.title}/>}</div></section>;
}
