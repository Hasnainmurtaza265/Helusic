
import DownloadButton from '../DownloadButton/DownloadButton';
import './Player.css';

export default function Player({
  audioRef,
  song,
  playing,
  currentTime,
  duration,
  volume,
  onVolume,
  onToggle,
  onNext,
  onPrevious,
  onSeek,
  onTime,
  onDuration,
  onEnded,
  onError,
  formatTime,
  ad,
  isPremium,
  isLoggedIn,
  onRequireLogin,
  onShare
}) {
  const adImage =
    ad?.imageUrl || ad?.image || ad?.banner || ad?.creativeUrl;

  const adLink = ad?.targetUrl || ad?.url || ad?.link || '#';

  return (
    <>
      <audio
        ref={audioRef}
        onTimeUpdate={onTime}
        onLoadedMetadata={onDuration}
        onEnded={onEnded}
        onError={onError}
      />

      <footer className="player-bar">

        <div className="player-track">
          {song ? (
            <img
              src={song.imageUrl || '/og-image.jpeg'}
              alt=""
            />
          ) : (
            <div className="player-placeholder">♫</div>
          )}

          <div className="player-track-text">
            <strong>{song?.title || 'Nothing playing'}</strong>
            <span>
              {song?.primaryArtists || 'Choose a track to begin'}
            </span>
          </div>

          {song && <button className="player-share-button" onClick={() => onShare?.(song)} aria-label="Share current song" title="Share song">↗</button>}
          {song && <DownloadButton song={song} compact isLoggedIn={isLoggedIn} onRequireLogin={onRequireLogin} />}
        </div>

        <div className="player-center">
          <div className="player-controls">
            <button
              onClick={onPrevious}
              disabled={!song}
              aria-label="Previous song"
            >
              ⏮
            </button>

            <button
              className="player-main-play"
              onClick={onToggle}
              disabled={!song}
              aria-label={playing ? 'Pause' : 'Play'}
            >
              {playing ? 'Ⅱ' : '▶'}
            </button>

            <button
              onClick={onNext}
              disabled={!song}
              aria-label="Next song"
            >
              ⏭
            </button>
          </div>

          <div className="player-progress">
            <span>{formatTime(currentTime)}</span>

            <input
              type="range"
              min="0"
              max={duration || 0}
              step="0.1"
              value={Math.min(currentTime, duration || 0)}
              onChange={(event) =>
                onSeek(Number(event.target.value))
              }
              aria-label="Playback position"
            />

            <span>{formatTime(duration)}</span>
          </div>
        </div>

        <div className="player-volume">
          <span>◖))</span>

          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={(event) =>
              onVolume(Number(event.target.value))
            }
            aria-label="Volume"
          />
        </div>

        {!isPremium && (
          <div className="player-ad">
            {adImage ? (
              <a
                href={adLink}
                target="_blank"
                rel="noopener noreferrer"
                className="player-ad-link"
              >
                <img src={adImage} alt={ad?.title || 'Advertisement'} />
                <span>AD</span>
              </a>
            ) : (
              <div className="player-ad-placeholder">
                <span>♫</span>
                <small>Advertisement</small>
              </div>
            )}
          </div>
        )}

      </footer>
    </>
  );
}
