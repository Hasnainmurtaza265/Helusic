import './Hero.css';

export default function Hero({ song, isPlaying, onToggle }) {
  return (
    <section className="hero wellness-hero">
      <div className="hero-copy">
        <span className="eyebrow"><i /> LISTEN&nbsp; • &nbsp;STAY HEALTHY&nbsp; • &nbsp;LIVE BETTER</span>
        <h1>Helusic</h1>
        <h2 className="hero-subtitle">Health &amp; Music</h2>
        <p>Your ultimate destination for relaxing music, wellness inspiration and a more balanced life.</p>
        <div className="hero-actions">
          <button className="hero-play" onClick={onToggle} disabled={!song}>{isPlaying ? 'Ⅱ  Pause Music' : '▶  Play Music'}</button>
          <button className="hero-secondary" onClick={() => document.querySelector('.music-section')?.scrollIntoView({ behavior: 'smooth' })}>Explore Music&nbsp; →</button>
        </div>
      </div>
      <div className="hero-art" aria-hidden="true">
        <div className="art-orbit orbit-one" />
        <div className="art-orbit orbit-two" />
        <div className="art-disc">♫</div>
        {song?.imageUrl && <img src={song.imageUrl} alt="" />}
        <div className="hero-art-caption">Feel every frequency</div>
      </div>
    </section>
  );
}
