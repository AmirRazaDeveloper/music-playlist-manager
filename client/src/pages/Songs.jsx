import React, { useState, useEffect } from 'react';
import api from '../services/api';
import SongModal from '../components/SongModal';
import { useToast } from '../context/ToastContext';
import { useAudioPlayer } from '../context/AudioPlayerContext';
import { Search, Plus, Heart, Music, Edit, Trash2, Play, Pause } from 'lucide-react';
import { SongRowSkeleton } from '../components/SkeletonLoader';

const Songs = () => {
  const { showToast } = useToast();
  const { playSong, currentSong, isPlaying } = useAudioPlayer();

  const [songs, setSongs] = useState([]);
  const [favoriteSongIds, setFavoriteSongIds] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [loading, setLoading] = useState(true);
  const [isAddSongModalOpen, setIsAddSongModalOpen] = useState(false);
  const [editingSong, setEditingSong] = useState(null);

  const GENRES = ['All', 'Synthwave', 'Lo-Fi', 'Pop', 'Rock', 'Jazz', 'Electronic', 'Acoustic'];

  const fetchSongsAndFavorites = async () => {
    try {
      setLoading(true);
      const [songsRes, favoritesRes] = await Promise.all([
        api.get(`/songs?search=${encodeURIComponent(search)}&genre=${encodeURIComponent(selectedGenre)}`),
        api.get('/favorites'),
      ]);

      setSongs(songsRes.data.songs || []);
      const favIds = (favoritesRes.data.favorites || []).map((fav) => fav.song.id);
      setFavoriteSongIds(favIds);
    } catch (err) {
      console.error('Failed to load songs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSongsAndFavorites();
  }, [search, selectedGenre]);

  const handleToggleFavorite = async (song) => {
    const isFav = favoriteSongIds.includes(song.id);
    try {
      if (isFav) {
        await api.delete(`/favorites/${song.id}`);
        setFavoriteSongIds(favoriteSongIds.filter((id) => id !== song.id));
        showToast(`Removed "${song.title}" from Liked Songs`, 'info');
      } else {
        await api.post(`/favorites/${song.id}`);
        setFavoriteSongIds([...favoriteSongIds, song.id]);
        showToast(`Added "${song.title}" to Liked Songs`, 'success');
      }
    } catch (err) {
      showToast('Failed to update favorite status', 'error');
    }
  };

  const handleCreateSong = async (songData) => {
    const res = await api.post('/songs', songData);
    setSongs([res.data.song, ...songs]);
    showToast(`Added "${res.data.song.title}" to Library`, 'success');
  };

  const handleUpdateSong = async (songData) => {
    if (!editingSong) return;
    const res = await api.put(`/songs/${editingSong.id}`, songData);
    setSongs(songs.map((s) => (s.id === editingSong.id ? res.data.song : s)));
    showToast(`Updated "${res.data.song.title}" details`, 'success');
    setEditingSong(null);
  };

  const handleDeleteSong = async (song) => {
    if (window.confirm(`Are you sure you want to delete "${song.title}" from the library?`)) {
      try {
        await api.delete(`/songs/${song.id}`);
        setSongs(songs.filter((s) => s.id !== song.id));
        showToast(`Deleted "${song.title}" from Library`, 'info');
      } catch (err) {
        showToast(err.response?.data?.error || 'Failed to delete song', 'error');
      }
    }
  };

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="space-y-6 pb-12 select-none">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Song Library</h1>
          <p className="text-sm text-spotify-subtext mt-1">Discover, search, and manage tracks across all genres.</p>
        </div>

        <button
          onClick={() => setIsAddSongModalOpen(true)}
          className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-spotify-green hover:bg-spotify-hover text-black font-bold text-sm shadow-xl transition-all cursor-pointer shrink-0"
        >
          <Plus className="w-5 h-5" />
          <span>Add New Song</span>
        </button>
      </div>

      {/* Search Bar + Genre Filter Pills */}
      <div className="space-y-4">
        <div className="relative max-w-lg">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-spotify-subtext" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by song title, artist, or album..."
            className="w-full bg-spotify-card border border-spotify-border/60 rounded-full pl-10 pr-4 py-2.5 text-sm text-white placeholder-spotify-subtext focus:outline-none focus:ring-2 focus:ring-spotify-green transition-all shadow-md"
          />
        </div>

        {/* Genre Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {GENRES.map((g) => (
            <button
              key={g}
              onClick={() => setSelectedGenre(g)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedGenre === g
                  ? 'bg-spotify-green text-black font-bold shadow-md'
                  : 'bg-spotify-card/80 text-spotify-subtext hover:text-white hover:bg-spotify-card border border-spotify-border/40'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      {/* Song Tracklist Table */}
      <div className="bg-spotify-dark/60 border border-spotify-border/40 rounded-2xl overflow-hidden shadow-xl">
        <div className="grid grid-cols-12 px-6 py-3 border-b border-spotify-border/40 text-xs font-bold uppercase tracking-wider text-spotify-subtext">
          <div className="col-span-1">#</div>
          <div className="col-span-5">Title</div>
          <div className="col-span-3">Album</div>
          <div className="col-span-1 text-right">Duration</div>
          <div className="col-span-2 text-right">Actions</div>
        </div>

        {loading ? (
          <div className="p-6 space-y-3">
            <SongRowSkeleton />
            <SongRowSkeleton />
            <SongRowSkeleton />
          </div>
        ) : songs.length === 0 ? (
          <div className="p-12 text-center text-spotify-subtext space-y-3">
            <Music className="w-12 h-12 text-spotify-subtext/40 mx-auto" />
            <h3 className="text-lg font-bold text-white">No songs found</h3>
            <p className="text-sm">Try adjusting your search criteria or add a new track to the library.</p>
          </div>
        ) : (
          songs.map((song, index) => {
            const isFav = favoriteSongIds.includes(song.id);
            const isThisPlaying = currentSong?.id === song.id && isPlaying;

            return (
              <div
                key={song.id}
                onClick={() => playSong(song, songs)}
                className="grid grid-cols-12 px-6 py-3.5 items-center hover:bg-spotify-card/60 transition-colors border-b border-spotify-border/20 text-sm text-spotify-subtext hover:text-white group cursor-pointer"
              >
                <div className="col-span-1 font-semibold text-spotify-subtext group-hover:text-spotify-green flex items-center">
                  {isThisPlaying ? (
                    <span className="text-spotify-green font-bold animate-pulse">▶</span>
                  ) : (
                    index + 1
                  )}
                </div>

                <div className="col-span-5 flex items-center gap-3">
                  <img
                    src={song.coverUrl || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=600&auto=format&fit=crop'}
                    alt={song.title}
                    className="w-10 h-10 object-cover rounded-md"
                  />
                  <div className="truncate">
                    <h4 className={`font-semibold truncate transition-colors ${isThisPlaying ? 'text-spotify-green' : 'text-white group-hover:text-spotify-green'}`}>
                      {song.title}
                    </h4>
                    <div className="flex items-center gap-2">
                      <p className="text-xs text-spotify-subtext truncate">{song.artist}</p>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-spotify-card border border-spotify-border/40 text-spotify-green">
                        {song.genre}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="col-span-3 truncate text-xs text-spotify-subtext">{song.album || 'Single'}</div>
                <div className="col-span-1 text-right font-mono text-xs text-spotify-subtext">
                  {formatDuration(song.duration)}
                </div>

                {/* Actions: Heart, Edit, Delete */}
                <div className="col-span-2 flex items-center justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={() => handleToggleFavorite(song)}
                    className="p-1.5 rounded text-spotify-subtext hover:text-white transition-colors cursor-pointer"
                    title={isFav ? 'Remove from Favorites' : 'Add to Favorites'}
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        isFav ? 'text-red-500 fill-current' : 'text-spotify-subtext hover:text-white'
                      }`}
                    />
                  </button>

                  <button
                    onClick={() => setEditingSong(song)}
                    className="p-1.5 rounded text-spotify-subtext hover:text-spotify-green transition-colors cursor-pointer opacity-0 group-hover:opacity-100"
                    title="Edit Song Details"
                  >
                    <Edit className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => handleDeleteSong(song)}
                    className="p-1.5 rounded text-spotify-subtext hover:text-red-400 transition-colors cursor-pointer opacity-0 group-hover:opacity-100"
                    title="Delete Song from Library"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add Song Modal */}
      <SongModal
        isOpen={isAddSongModalOpen}
        onClose={() => setIsAddSongModalOpen(false)}
        onSubmit={handleCreateSong}
        isEditing={false}
      />

      {/* Edit Song Modal */}
      <SongModal
        isOpen={!!editingSong}
        onClose={() => setEditingSong(null)}
        onSubmit={handleUpdateSong}
        initialData={editingSong}
        isEditing={true}
      />
    </div>
  );
};

export default Songs;
