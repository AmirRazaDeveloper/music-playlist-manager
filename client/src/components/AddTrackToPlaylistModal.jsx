import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { X, Plus, Music, Check, Search, Loader2 } from 'lucide-react';

const AddTrackToPlaylistModal = ({ isOpen, onClose, playlistId, existingSongIds = [], onSongAdded }) => {
  const [songs, setSongs] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [addingSongId, setAddingSongId] = useState(null);

  useEffect(() => {
    if (isOpen) {
      fetchSongs();
    }
  }, [isOpen, search]);

  const fetchSongs = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/songs?search=${encodeURIComponent(search)}`);
      setSongs(res.data.songs || []);
    } catch (err) {
      console.error('Failed to fetch songs:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const handleAddSong = async (songId) => {
    try {
      setAddingSongId(songId);
      await api.post(`/playlists/${playlistId}/songs`, { songId });
      onSongAdded();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to add song to playlist');
    } finally {
      setAddingSongId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-spotify-dark border border-spotify-border rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-4 max-h-[85vh] flex flex-col relative">
        <div className="flex items-center justify-between border-b border-spotify-border/40 pb-4">
          <h2 className="text-xl font-bold text-white">Add Songs to Playlist</h2>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-spotify-subtext hover:text-white hover:bg-spotify-card transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Field */}
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-spotify-subtext" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search songs by title or artist..."
            className="w-full bg-spotify-card border border-spotify-border/60 rounded-full pl-9 pr-4 py-2 text-sm text-white placeholder-spotify-subtext focus:outline-none focus:ring-2 focus:ring-spotify-green transition-all"
          />
        </div>

        {/* Song List */}
        <div className="flex-1 overflow-y-auto space-y-2 pr-1 min-h-[300px]">
          {loading ? (
            <div className="flex items-center justify-center py-12 text-spotify-subtext">
              <Loader2 className="w-6 h-6 animate-spin text-spotify-green" />
            </div>
          ) : songs.length === 0 ? (
            <div className="text-center py-12 text-spotify-subtext space-y-2">
              <Music className="w-8 h-8 mx-auto opacity-50" />
              <p className="text-sm">No songs found in library.</p>
            </div>
          ) : (
            songs.map((song) => {
              const isAlreadyAdded = existingSongIds.includes(song.id);
              const isAdding = addingSongId === song.id;

              return (
                <div
                  key={song.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-spotify-card/40 border border-spotify-border/20 hover:border-spotify-border/60 transition-all"
                >
                  <div className="flex items-center gap-3 truncate">
                    <img
                      src={song.coverUrl || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=600&auto=format&fit=crop'}
                      alt={song.title}
                      className="w-10 h-10 object-cover rounded-md"
                    />
                    <div className="truncate">
                      <h4 className="font-semibold text-white text-sm truncate">{song.title}</h4>
                      <p className="text-xs text-spotify-subtext truncate">{song.artist}</p>
                    </div>
                  </div>

                  {isAlreadyAdded ? (
                    <span className="flex items-center gap-1 text-xs font-semibold text-spotify-green bg-spotify-green/10 border border-spotify-green/30 px-3 py-1.5 rounded-full">
                      <Check className="w-3.5 h-3.5" />
                      Added
                    </span>
                  ) : (
                    <button
                      onClick={() => handleAddSong(song.id)}
                      disabled={isAdding}
                      className="flex items-center gap-1 text-xs font-bold bg-spotify-card hover:bg-spotify-green hover:text-black border border-spotify-border text-white px-3 py-1.5 rounded-full transition-all cursor-pointer disabled:opacity-50"
                    >
                      {isAdding ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" />
                          Add
                        </>
                      )}
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default AddTrackToPlaylistModal;
