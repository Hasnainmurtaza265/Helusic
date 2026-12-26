import './Hero.css';

export default function Hero({ song, isPlaying, onToggle }) {
  return (
    <section className="hero wellness-hero">
      <div className="hero-copy">
        <span className="eyebrow"><i /> YOUR SOUND. YOUR UNIVERSE.</span>
        <h1>Feel the music.<br /><span>Live the moment.</span></h1>
        <h2 className="hero-subtitle">Every mood has a melody.</h2>
        <p>Discover your next favourite track, build your soundtrack and let every beat take you somewhere new.</p>
        <div className="hero-actions">
          <button className="hero-play" onClick={onToggle} disabled={!song}>{isPlaying ? 'Ⅱ  Pause Music' : '▶  Play Music'}</button>
          <button className="hero-secondary" onClick={() => document.querySelector('.music-section')?.scrollIntoView({ behavior: 'smooth' })}>Explore Music&nbsp; →</button>
        </div>
        <div className="hero-soundline" aria-hidden="true">
          {Array.from({ length: 34 }, (_, i) => <i key={i} style={{ '--bar': `${18 + ((i * 17) % 75)}%`, '--delay': `${(i % 11) * -0.13}s` }} />)}
        </div>
      </div>
      <div className="hero-art" aria-hidden="true">
        <div className="art-orbit orbit-one" />
        <div className="art-orbit orbit-two" />
        <div className="art-disc">♫</div>
        {song?.imageUrl && <img src={song.imageUrl} alt="" />}
        <div className="hero-art-caption">FEEL EVERY FREQUENCY</div>
        <span className="hero-float-note note-one">♪</span>
        <span className="hero-float-note note-two">♫</span>
      </div>
    </section>
  );
}
