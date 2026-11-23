import { useEffect, useRef, useState } from 'react';
import { addToList } from '../utils/storage';
import { normalizeSong } from '../services/musicApi';

export default function useMusicPlayer() {
  const audioRef = useRef(null);
  const [currentSong, setCurrentSong] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [playerError, setPlayerError] = useState('');

  const playSong = (song) => {
    const normalized = normalizeSong(song);
    if (!normalized.audioUrl) { setPlayerError('Audio URL is not available for this song.'); return; }
    setPlayerError(''); setCurrentSong(normalized); setCurrentTime(0); setDuration(0);
    addToList('recentlyPlayed', normalized, 20);
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentSong?.audioUrl) return;
    audio.pause(); audio.src = currentSong.audioUrl; audio.volume = volume; audio.load();
    audio.play().then(() => { setIsPlaying(true); setPlayerError(''); }).catch(() => { setIsPlaying(false); setPlayerError('Could not play this audio. Try another song.'); });
  }, [currentSong]);

  useEffect(() => { if (audioRef.current) audioRef.current.volume = volume; }, [volume]);

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio || !currentSong) return;
    if (audio.paused) { try { await audio.play(); setIsPlaying(true); setPlayerError(''); } catch { setPlayerError('Unable to resume playback.'); } }
    else { audio.pause(); setIsPlaying(false); }
  };

  const seek = (value) => { if (audioRef.current) { audioRef.current.currentTime = value; setCurrentTime(value); } };
  const playAdjacent = (songs, direction) => {
    if (!songs.length) return;
    const index = songs.findIndex((song) => song.id === currentSong?.id);
    const next = index < 0 ? 0 : (index + direction + songs.length) % songs.length;
    playSong(songs[next]);
  };
  const formatTime = (time) => `${Math.floor((time || 0) / 60)}:${String(Math.floor((time || 0) % 60)).padStart(2, '0')}`;

  return { audioRef, currentSong, isPlaying, duration, currentTime, volume, setVolume, playerError, setPlayerError, playSong, togglePlay, seek, playNext: (songs) => playAdjacent(songs, 1), playPrevious: (songs) => playAdjacent(songs, -1), formatTime, setIsPlaying, setDuration, setCurrentTime };
}
