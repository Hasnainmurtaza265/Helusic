import './Hero.css';

export default function Hero({ song, isPlaying, onToggle }) {
  return (
    <section className="hero wellness-hero">
      <div className="hero-copy">
        <span className="eyebrow"><i /> ENTER THE HELUSIC DIMENSION</span>
        <h1>Music in a<br /><span>new dimension.</span></h1>
        <h2 className="hero-subtitle">Your sound. Your space. Your universe.</h2>
        <p>Explore sound through a new dimension. Discover tracks, collect favourites and build a world around your music.</p>
        <div className="hero-actions">
          <button className="hero-play" onClick={onToggle} disabled={!song}>{isPlaying ? 'Ⅱ  Pause Music' : '▶  Play Music'}</button>
          <button className="hero-secondary" onClick={() => document.querySelector('.music-section')?.scrollIntoView({ behavior: 'smooth' })}>Explore Universe&nbsp; ↗</button>
        </div>
        <div className="hero-soundline" aria-hidden="true">
          {Array.from({ length: 34 }, (_, i) => <i key={i} style={{ '--bar': `${18 + ((i * 17) % 75)}%`, '--delay': `${(i % 11) * -0.13}s` }} />)}
        </div>
      </div>

      <div className="hero-3d-stage" aria-label="Three dimensional music artwork">
        <div className="stage-grid" />
        <div className="stage-ring ring-back" />
        <div className="stage-ring ring-front" />
        <div className="stage-platform platform-back" />
        <div className="stage-platform platform-front" />
        <div className="vinyl-3d">
          <div className="vinyl-edge" />
          <div className="vinyl-face">
            <div className="vinyl-grooves" />
            <div className="vinyl-label">
              {song?.imageUrl ? <img src={song.imageUrl} alt="" /> : <span>♫</span>}
            </div>
            <i className="vinyl-hole" />
          </div>
        </div>
        <div className="floating-album album-back">
          <div className="album-cover"><span>H</span><small>HE LUSIC / VOL. 01</small></div>
        </div>
        <div className="floating-album album-front">
          <div className="album-cover album-cover-alt"><span>♫</span><small>INTO THE SOUND</small></div>
        </div>
        <div className="floating-cube cube-one"><i /><b /><em /></div>
        <div className="floating-cube cube-two"><i /><b /><em /></div>
        <div className="stage-orb orb-one" />
        <div className="stage-orb orb-two" />
        <div className="stage-caption"><span className="live-dot" /> NOW PLAYING IN 3D</div>
      </div>
    </section>
  );
}
