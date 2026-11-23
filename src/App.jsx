
import { useEffect, useMemo, useState } from 'react';

import Sidebar from './components/Sidebar/Sidebar';
import Header from './components/Header/Header';
import Hero from './components/Hero/Hero';
import SongGrid from './components/SongGrid/SongGrid';
import Player from './components/Player/Player';

import useMusicPlayer from './hooks/useMusicPlayer';

import {
  searchSongs,
  normalizeSong
} from './services/musicApi';

import {
  addToList,
  readStorage,
  writeStorage
} from './utils/storage';

import './App.css';

export default function App() {
  const [query, setQuery] = useState('');
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [activeView, setActiveView] = useState('home');
  const [mobileOpen, setMobileOpen] = useState(false);

  const [favorites, setFavorites] = useState(
    () => readStorage('helusicFavorites')
  );

  const [recent, setRecent] = useState(
    () => readStorage('recentlyPlayed')
  );

  const [downloaded, setDownloaded] = useState(
    () => readStorage('helusicDownloads')
  );

  const player = useMusicPlayer();

  // Shuffle songs randomly
  const shuffleSongs = (list) => {
    const shuffled = [...list];

    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));

      [shuffled[i], shuffled[j]] = [
        shuffled[j],
        shuffled[i]
      ];
    }

    return shuffled;
  };

  // Load songs from JioSaavn API
  const loadSongs = async (
    search = 'top hindi songs',
    randomize = false
  ) => {
    setLoading(true);
    setError('');

    try {
      const result = await searchSongs(search);

      if (randomize && result.length > 1) {
        const shuffled = shuffleSongs(result);

        // Avoid same first song
        if (
          shuffled[0]?.id === songs[0]?.id &&
          shuffled.length > 1
        ) {
          shuffled.push(shuffled.shift());
        }

        setSongs(shuffled);
      } else {
        setSongs(result);
      }

      if (!result.length) {
        setError('No songs found. Try another search.');
      }

    } catch (err) {
      setSongs([]);

      setError(
        err.message || 'Unable to load songs.'
      );

    } finally {
      setLoading(false);
    }
  };

  // Initial load - random songs order
  useEffect(() => {
    loadSongs('top hindi songs', true);
  }, []);

  // Listen for storage changes
  useEffect(() => {
    const refresh = () => {
      setRecent(readStorage('recentlyPlayed'));
    };

    window.addEventListener('storage', refresh);

    return () => {
      window.removeEventListener('storage', refresh);
    };
  }, []);

  // Toggle favorite songs
  const toggleFavorite = (song) => {
    const exists = favorites.some(
      (item) => item.id === song.id
    );

    const next = exists
      ? favorites.filter(
          (item) => item.id !== song.id
        )
      : [normalizeSong(song), ...favorites];

    setFavorites(next);

    writeStorage('helusicFavorites', next);
  };

  // Get visible songs according to active section
  const visibleSongs = useMemo(() => {
    if (activeView === 'favorites') {
      return favorites;
    }

    if (activeView === 'recent') {
      return recent;
    }

    if (activeView === 'downloads') {
      return downloaded;
    }

    return songs;

  }, [
    activeView,
    favorites,
    recent,
    downloaded,
    songs
  ]);

  // Section titles
  const titles = {
    home: query
      ? `Search results for “${query}”`
      : 'Made for your mood',

    favorites: 'Your favorites',
    recent: 'Recently played',
    downloads: 'Your downloads'
  };

  // Search handler
  const onSearch = () => {
    setActiveView('home');

    if (query.trim()) {
      loadSongs(query.trim());
    }
  };

  // Download handler
  const handleDownload = (song) => {
    const next = addToList(
      'helusicDownloads',
      normalizeSong(song)
    );

    setDownloaded(next);
  };

  return (
    <div className="app-shell">

      <Sidebar
        activeView={activeView}
        onChange={setActiveView}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      <main className="main-content">

        <Header
          query={query}
          setQuery={setQuery}
          onSearch={onSearch}
          onMenu={() => setMobileOpen(true)}
        />

        {activeView === 'home' && (
          <Hero
            song={player.currentSong}
            isPlaying={player.isPlaying}
            onToggle={player.togglePlay}
          />
        )}

        {player.playerError && (
          <div className="app-alert" role="status">
            {player.playerError}
          </div>
        )}

        <section className="music-section">

          <div className="section-heading">

            <div>
              <span className="section-kicker">
                {activeView === 'home'
                  ? 'EXPLORE'
                  : 'YOUR COLLECTION'}
              </span>

              <h2>{titles[activeView]}</h2>
            </div>

            {activeView === 'home' && (
              <button
                className="refresh-button"
                onClick={() =>
                  loadSongs(
                    query.trim() || 'top hindi songs',
                    true
                  )
                }
                disabled={loading}
              >
                {loading
                  ? 'Loading...'
                  : 'Discover More ↻'}
              </button>
            )}

          </div>

          <SongGrid
            songs={visibleSongs}
            loading={
              activeView === 'home' && loading
            }
            error={
              activeView === 'home' ? error : ''
            }
            currentSong={player.currentSong}
            favorites={favorites}
            onPlay={(song) => {
              player.playSong(song);

              setRecent(
                readStorage('recentlyPlayed')
              );
            }}
            onFavorite={toggleFavorite}
            onDownloaded={handleDownload}
            emptyText={
              activeView === 'downloads'
                ? 'No downloaded tracks saved in this library yet. Use the download arrow on a song.'
                : undefined
            }
          />

        </section>

        <footer className="page-footer">
          Helusic <span>•</span> Music for every moment
        </footer>

      </main>

      <Player
        audioRef={player.audioRef}
        song={player.currentSong}
        playing={player.isPlaying}
        currentTime={player.currentTime}
        duration={player.duration}
        volume={player.volume}
        onVolume={player.setVolume}
        onToggle={player.togglePlay}
        onNext={() => player.playNext(songs)}
        onPrevious={() => player.playPrevious(songs)}
        onSeek={player.seek}
        onTime={() =>
          player.setCurrentTime(
            player.audioRef.current?.currentTime || 0
          )
        }
        onDuration={() =>
          player.setDuration(
            player.audioRef.current?.duration || 0
          )
        }
        onEnded={() => player.playNext(songs)}
        onError={() => {
          if (player.audioRef.current?.error) {
            player.setPlayerError(
              'Audio could not be loaded. Try another track.'
            );
          }
        }}
        formatTime={player.formatTime}
      />

    </div>
  );
}
