import React from 'react';
import { useAudioPlayer } from '../context/AudioPlayerContext';
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Shuffle, Repeat } from 'lucide-react';

const AudioPlayer = () => {
  const {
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
    togglePlayPause,
    seekTo,
    changeVolume,
    toggleMute,
    playNext,
    playPrevious,
  } = useAudioPlayer();

  if (!currentSong) return null;

  const formatTime = (seconds) => {
    if (isNaN(seconds) || seconds < 0) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 h-20 bg-spotify-dark/95 backdrop-blur-xl border-t border-spotify-border/60 px-4 md:px-8 flex items-center justify-between z-40 select-none shadow-2xl animate-in slide-in-from-bottom-5 duration-300">
      {/* Left Column: Track Artwork & Meta */}
      <div className="flex items-center gap-3 w-1/4 min-w-[180px]">
        <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-spotify-card shrink-0 border border-spotify-border/40">
          <img
            src={currentSong.coverUrl || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=600&auto=format&fit=crop'}
            alt={currentSong.title}
            className={`w-full h-full object-cover ${isPlaying ? 'animate-spin-slow' : ''}`}
          />
        </div>

        <div className="truncate">
          <h4 className="font-semibold text-white text-sm truncate">{currentSong.title}</h4>
          <p className="text-xs text-spotify-subtext truncate">{currentSong.artist}</p>
        </div>
      </div>

      {/* Middle Column: Playback Controls & Progress Seek Bar */}
      <div className="flex flex-col items-center gap-1.5 flex-1 max-w-xl px-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setIsShuffle(!isShuffle)}
            className={`transition-colors cursor-pointer ${
              isShuffle ? 'text-spotify-green' : 'text-spotify-subtext hover:text-white'
            }`}
            title="Toggle Shuffle"
          >
            <Shuffle className="w-4 h-4" />
          </button>

          <button
            onClick={playPrevious}
            className="text-spotify-subtext hover:text-white transition-colors cursor-pointer"
            title="Previous Track"
          >
            <SkipBack className="w-5 h-5" />
          </button>

          <button
            onClick={togglePlayPause}
            className="w-10 h-10 rounded-full bg-white hover:scale-105 text-black flex items-center justify-center transition-transform cursor-pointer shadow-lg"
          >
            {isPlaying ? (
              <Pause className="w-5 h-5 fill-current" />
            ) : (
              <Play className="w-5 h-5 fill-current translate-x-0.5" />
            )}
          </button>

          <button
            onClick={playNext}
            className="text-spotify-subtext hover:text-white transition-colors cursor-pointer"
            title="Next Track"
          >
            <SkipForward className="w-5 h-5" />
          </button>

          <button
            onClick={() => setIsRepeat(!isRepeat)}
            className={`transition-colors cursor-pointer ${
              isRepeat ? 'text-spotify-green' : 'text-spotify-subtext hover:text-white'
            }`}
            title="Toggle Repeat"
          >
            <Repeat className="w-4 h-4" />
          </button>
        </div>

        {/* Seek Bar Timeline */}
        <div className="w-full flex items-center gap-2 text-xs font-mono text-spotify-subtext">
          <span>{formatTime(currentTime)}</span>
          <input
            type="range"
            min="0"
            max={duration || 100}
            value={currentTime || 0}
            onChange={(e) => seekTo(Number(e.target.value))}
            className="w-full h-1 bg-spotify-border rounded-lg appearance-none cursor-pointer accent-spotify-green hover:accent-spotify-hover"
          />
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      {/* Right Column: Volume Controls */}
      <div className="flex items-center justify-end gap-2 w-1/4 min-w-[140px]">
        <button
          onClick={toggleMute}
          className="text-spotify-subtext hover:text-white transition-colors cursor-pointer"
        >
          {isMuted || volume === 0 ? (
            <VolumeX className="w-5 h-5 text-red-400" />
          ) : (
            <Volume2 className="w-5 h-5" />
          )}
        </button>

        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={isMuted ? 0 : volume}
          onChange={(e) => changeVolume(Number(e.target.value))}
          className="w-24 h-1 bg-spotify-border rounded-lg appearance-none cursor-pointer accent-spotify-green hover:accent-spotify-hover"
        />
      </div>
    </div>
  );
};

export default AudioPlayer;
