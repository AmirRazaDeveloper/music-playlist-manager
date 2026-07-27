import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Heart, Play, Clock, Music } from 'lucide-react';
import { SongRowSkeleton } from '../components/SkeletonLoader';

const Favorites = () => {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchFavorites = async () => {
    try {
      setLoading(true);
      const res = await api.get('/favorites');
      setFavorites(res.data.favorites || []);
    } catch (err) {
      console.error('Failed to load favorites:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFavorites();
  }, []);

  const handleToggleFavorite = async (songId) => {
    try {
      await api.delete(`/favorites/${songId}`);
      setFavorites(favorites.filter((fav) => fav.song.id !== songId));
    } catch (err) {
      console.error('Failed to remove favorite:', err);
    }
  };

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="space-y-8 pb-12 select-none">
      {/* Red Gradient Banner */}
      <div className="flex flex-col md:flex-row items-start md:items-end gap-6 bg-gradient-to-b from-red-950/80 via-spotify-dark/60 to-spotify-dark/40 border border-spotify-border/40 p-8 rounded-3xl shadow-2xl">
        <div className="w-48 h-48 md:w-56 md:h-56 rounded-2xl bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 flex items-center justify-center shadow-2xl shrink-0 border border-white/10">
          <Heart className="w-24 h-24 text-white fill-current animate-pulse-slow" />
        </div>

        <div className="space-y-3 flex-1">
          <span className="text-xs font-bold uppercase tracking-wider text-red-400">Playlist</span>
          <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight">Liked Songs</h1>
          <p className="text-sm text-spotify-subtext">Your personal collection of saved favorite tracks.</p>

          <div className="flex items-center gap-3 text-xs text-spotify-subtext pt-2 font-medium">
            <span className="text-white font-semibold">{favorites.length} liked tracks</span>
          </div>
        </div>
      </div>

      {/* Action Toolbar */}
      <div className="flex items-center gap-4 px-2">
        <button className="w-14 h-14 rounded-full bg-spotify-green text-black flex items-center justify-center shadow-2xl hover:scale-105 transition-transform cursor-pointer">
          <Play className="w-7 h-7 fill-current translate-x-0.5" />
        </button>
      </div>

      {/* Tracklist Table */}
      <div className="bg-spotify-dark/60 border border-spotify-border/40 rounded-2xl overflow-hidden shadow-xl">
        <div className="grid grid-cols-12 px-6 py-3 border-b border-spotify-border/40 text-xs font-bold uppercase tracking-wider text-spotify-subtext">
          <div className="col-span-1">#</div>
          <div className="col-span-5">Title</div>
          <div className="col-span-3">Album</div>
          <div className="col-span-2 text-right">Duration</div>
          <div className="col-span-1 text-right">Unlike</div>
        </div>

        {loading ? (
          <div className="p-6 space-y-3">
            <SongRowSkeleton />
            <SongRowSkeleton />
          </div>
        ) : favorites.length === 0 ? (
          <div className="p-12 text-center text-spotify-subtext space-y-3">
            <Heart className="w-12 h-12 text-red-500/40 mx-auto" />
            <h3 className="text-lg font-bold text-white">Songs you like will appear here</h3>
            <p className="text-sm text-spotify-subtext">Save songs by tapping the heart icon in the song library.</p>
          </div>
        ) : (
          favorites.map((fav, index) => (
            <div
              key={fav.id}
              className="grid grid-cols-12 px-6 py-3.5 items-center hover:bg-spotify-card/60 transition-colors border-b border-spotify-border/20 text-sm text-spotify-subtext hover:text-white group"
            >
              <div className="col-span-1 font-semibold text-spotify-subtext group-hover:text-spotify-green">
                {index + 1}
              </div>

              <div className="col-span-5 flex items-center gap-3">
                <img
                  src={fav.song.coverUrl || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=600&auto=format&fit=crop'}
                  alt={fav.song.title}
                  className="w-10 h-10 object-cover rounded-md"
                />
                <div className="truncate">
                  <h4 className="font-semibold text-white truncate group-hover:text-spotify-green transition-colors">
                    {fav.song.title}
                  </h4>
                  <p className="text-xs text-spotify-subtext truncate">{fav.song.artist}</p>
                </div>
              </div>

              <div className="col-span-3 truncate text-xs text-spotify-subtext">{fav.song.album || 'Single'}</div>
              <div className="col-span-2 text-right font-mono text-xs text-spotify-subtext">
                {formatDuration(fav.song.duration)}
              </div>

              <div className="col-span-1 text-right">
                <button
                  onClick={() => handleToggleFavorite(fav.song.id)}
                  className="p-1 rounded text-red-500 hover:scale-110 transition-transform cursor-pointer"
                  title="Remove from Liked Songs"
                >
                  <Heart className="w-5 h-5 fill-current" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Favorites;
