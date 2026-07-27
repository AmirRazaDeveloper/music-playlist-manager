import React, { createContext, useContext, useState, useRef, useEffect } from 'react';

const AudioPlayerContext = createContext(null);

export const AudioPlayerProvider = ({ children }) => {
  const [currentSong, setCurrentSong] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [isShuffle, setIsShuffle] = useState(false);
  const [isRepeat, setIsRepeat] = useState(false);
  const [queue, setQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(-1);

  const audioRef = useRef(new Audio());

  useEffect(() => {
    const audio = audioRef.current;
    audio.volume = volume;

    const handleTimeUpdate = () => setCurrentTime(audio.currentTime);
    const handleLoadedMetadata = () => setDuration(audio.duration || 0);
    const handleEnded = () => {
      if (isRepeat) {
        audio.currentTime = 0;
        audio.play().catch((err) => console.error(err));
      } else {
        playNext();
      }
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [queue, currentIndex, isRepeat, isShuffle]);

  const playSong = (song, songQueue = []) => {
    if (!song || !song.audioUrl) return;

    const audio = audioRef.current;

    if (currentSong?.id === song.id) {
      togglePlayPause();
      return;
    }

    setCurrentSong(song);
    audio.src = song.audioUrl;
    audio.play().then(() => {
      setIsPlaying(true);
    }).catch((err) => {
      console.error('Audio play error:', err);
      setIsPlaying(false);
    });

    if (songQueue.length > 0) {
      setQueue(songQueue);
      const idx = songQueue.findIndex((s) => s.id === song.id || s.song?.id === song.id);
      setCurrentIndex(idx !== -1 ? idx : 0);
    }
  };

  const togglePlayPause = () => {
    if (!currentSong) return;

    const audio = audioRef.current;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play().then(() => {
        setIsPlaying(true);
      }).catch((err) => console.error('Audio play error:', err));
    }
  };

  const seekTo = (seconds) => {
    if (!currentSong) return;
    const audio = audioRef.current;
    audio.currentTime = seconds;
    setCurrentTime(seconds);
  };

  const changeVolume = (newVolume) => {
    const vol = Math.max(0, Math.min(1, newVolume));
    setVolume(vol);
    audioRef.current.volume = vol;
    setIsMuted(vol === 0);
  };

  const toggleMute = () => {
    const audio = audioRef.current;
    if (isMuted) {
      audio.volume = volume || 0.8;
      setIsMuted(false);
    } else {
      audio.volume = 0;
      setIsMuted(true);
    }
  };

  const playNext = () => {
    if (queue.length === 0 || currentIndex === -1) return;

    let nextIdx;
    if (isShuffle) {
      nextIdx = Math.floor(Math.random() * queue.length);
    } else {
      nextIdx = (currentIndex + 1) % queue.length;
    }

    const nextItem = queue[nextIdx];
    const nextSong = nextItem.song || nextItem;
    setCurrentIndex(nextIdx);
    playSong(nextSong, queue);
  };

  const playPrevious = () => {
    if (queue.length === 0 || currentIndex === -1) return;

    const prevIdx = (currentIndex - 1 + queue.length) % queue.length;
    const prevItem = queue[prevIdx];
    const prevSong = prevItem.song || prevItem;
    setCurrentIndex(prevIdx);
    playSong(prevSong, queue);
  };

  return (
    <AudioPlayerContext.Provider
      value={{
        currentSong,
        isPlaying,
        currentTime,
        duration,
        volume,
        isMuted,
        isShuffle,
        isRepeat,
        setIsShuffle,
        setIsRepeat,
        playSong,
        togglePlayPause,
        seekTo,
        changeVolume,
        toggleMute,
        playNext,
        playPrevious,
      }}
    >
      {children}
    </AudioPlayerContext.Provider>
  );
};

export const useAudioPlayer = () => {
  const context = useContext(AudioPlayerContext);
  if (!context) {
    throw new Error('useAudioPlayer must be used within an AudioPlayerProvider');
  }
  return context;
};
