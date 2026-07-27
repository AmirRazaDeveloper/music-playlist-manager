import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useAudioPlayer } from '../context/AudioPlayerContext';
import { useToast } from '../context/ToastContext';
import PlaylistModal from '../components/PlaylistModal';
import AddTrackToPlaylistModal from '../components/AddTrackToPlaylistModal';
import { Play, Edit3, Trash2, Clock, Music, User, Globe, Lock, Plus, MinusCircle, ChevronUp, ChevronDown } from 'lucide-react';
import { SongRowSkeleton } from '../components/SkeletonLoader';

const PlaylistDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();
  const { playSong, currentSong, isPlaying } = useAudioPlayer();

  const [playlist, setPlaylist] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddTrackModalOpen, setIsAddTrackModalOpen] = useState(false);

  const fetchPlaylistDetail = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await api.get(`/playlists/${id}`);
      setPlaylist(res.data.playlist);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load playlist.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlaylistDetail();
  }, [id]);

  const handleUpdatePlaylist = async (updatedData) => {
    const res = await api.put(`/playlists/${id}`, updatedData);
    setPlaylist(res.data.playlist);
    showToast('Updated playlist details', 'success');
  };

  const handleDeletePlaylist = async () => {
    if (window.confirm(`Are you sure you want to delete "${playlist.name}"?`)) {
      try {
        await api.delete(`/playlists/${id}`);
        showToast(`Deleted playlist "${playlist.name}"`, 'info');
        navigate('/library');
      } catch (err) {
        showToast(err.response?.data?.error || 'Failed to delete playlist', 'error');
      }
    }
  };

  const handleRemoveSong = async (songId) => {
    try {
      await api.delete(`/playlists/${id}/songs/${songId}`);
      setPlaylist({
        ...playlist,
        songs: playlist.songs.filter((item) => item.song.id !== songId),
      });
      showToast('Removed track from playlist', 'info');
    } catch (err) {
      showToast(err.response?.data?.error || 'Failed to remove song', 'error');
    }
  };

  const handleMoveTrack = async (index, direction) => {
    if (!playlist || !playlist.songs) return;
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= playlist.songs.length) return;

    const newSongs = [...playlist.songs];
    const temp = newSongs[index];
    newSongs[index] = newSongs[newIndex];
    newSongs[newIndex] = temp;

    // Build payload with updated order positions
    const songOrders = newSongs.map((item, idx) => ({
      songId: item.song.id,
      order: idx + 1,
    }));

    setPlaylist({ ...playlist, songs: newSongs });

    try {
      await api.put(`/playlists/${id}/songs/reorder`, { songOrders });
    } catch (err) {
      showToast('Failed to update track order', 'error');
      fetchPlaylistDetail();
    }
  };

  const handlePlayPlaylist = () => {
    if (!playlist || !playlist.songs || playlist.songs.length === 0) return;
    const firstSong = playlist.songs[0].song;
    const songQueue = playlist.songs.map((item) => item.song);
    playSong(firstSong, songQueue);
  };

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const isOwner = user && playlist && user.id === playlist.userId;
  const existingSongIds = playlist?.songs?.map((item) => item.song.id) || [];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-64 bg-spotify-dark/60 rounded-3xl animate-pulse"></div>
        <SongRowSkeleton />
        <SongRowSkeleton />
      </div>
    );
  }

  if (error || !playlist) {
    return (
      <div className="bg-spotify-dark border border-spotify-border p-12 rounded-3xl text-center space-y-4">
        <Music className="w-16 h-16 text-spotify-subtext mx-auto" />
        <h2 className="text-2xl font-bold text-white">{error || 'Playlist Not Found'}</h2>
        <button
          onClick={() => navigate('/')}
          className="px-6 py-2.5 rounded-full bg-spotify-green text-black font-bold text-sm cursor-pointer"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12 select-none">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row items-start md:items-end gap-6 bg-gradient-to-b from-emerald-950/80 to-spotify-dark/40 border border-spotify-border/40 p-8 rounded-3xl shadow-2xl">
        <img
          src={playlist.coverUrl || 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?q=80&w=600&auto=format&fit=crop'}
          alt={playlist.name}
          className="w-48 h-48 md:w-56 md:h-56 object-cover rounded-2xl shadow-2xl shrink-0 border border-spotify-border/40"
        />

        <div className="space-y-3 flex-1">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-spotify-green">
            {playlist.isPublic ? <Globe className="w-4 h-4" /> : <Lock className="w-4 h-4 text-yellow-400" />}
            <span>{playlist.isPublic ? 'Public Playlist' : 'Private Playlist'}</span>
          </div>

          <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight">{playlist.name}</h1>

          {playlist.description && (
            <p className="text-sm text-spotify-subtext max-w-2xl">{playlist.description}</p>
          )}

          <div className="flex items-center gap-3 text-xs text-spotify-subtext pt-2 font-medium">
            <span className="flex items-center gap-1.5 text-white font-semibold">
              <User className="w-4 h-4 text-spotify-green" />
              {playlist.user?.name}
            </span>
            <span>•</span>
            <span>{playlist.songs?.length || 0} songs</span>
          </div>
        </div>
      </div>

      {/* Action Toolbar */}
      <div className="flex items-center justify-between px-2">
        <div className="flex items-center gap-4">
          <button
            onClick={handlePlayPlaylist}
            disabled={!playlist.songs || playlist.songs.length === 0}
            className="w-14 h-14 rounded-full bg-spotify-green text-black flex items-center justify-center shadow-2xl hover:scale-105 transition-transform cursor-pointer disabled:opacity-50"
            title="Play Playlist"
          >
            <Play className="w-7 h-7 fill-current translate-x-0.5" />
          </button>

          {isOwner && (
            <>
              <button
                onClick={() => setIsAddTrackModalOpen(true)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-spotify-card hover:bg-spotify-cardHover border border-spotify-border text-white text-sm font-bold transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4 text-spotify-green" />
                <span>Add Songs</span>
              </button>

              <button
                onClick={() => setIsEditModalOpen(true)}
                className="p-3 rounded-full bg-spotify-card border border-spotify-border/60 hover:border-spotify-green text-spotify-subtext hover:text-white transition-all cursor-pointer"
                title="Edit Playlist Details"
              >
                <Edit3 className="w-5 h-5" />
              </button>

              <button
                onClick={handleDeletePlaylist}
                className="p-3 rounded-full bg-spotify-card border border-spotify-border/60 hover:border-red-500 text-spotify-subtext hover:text-red-400 transition-all cursor-pointer"
                title="Delete Playlist"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Tracks Table */}
      <div className="bg-spotify-dark/60 border border-spotify-border/40 rounded-2xl overflow-hidden shadow-xl">
        <div className="grid grid-cols-12 px-6 py-3 border-b border-spotify-border/40 text-xs font-bold uppercase tracking-wider text-spotify-subtext">
          <div className="col-span-1">#</div>
          <div className="col-span-5">Title</div>
          <div className="col-span-3">Album</div>
          <div className="col-span-1 text-right">Duration</div>
          <div className="col-span-2 text-right">Actions</div>
        </div>

        {playlist.songs?.length === 0 ? (
          <div className="p-12 text-center text-spotify-subtext space-y-4">
            <Music className="w-10 h-10 mx-auto opacity-50 text-spotify-green" />
            <p className="text-sm font-medium">No songs added to this playlist yet.</p>
            {isOwner && (
              <button
                onClick={() => setIsAddTrackModalOpen(true)}
                className="px-6 py-2 rounded-full bg-spotify-green text-black font-bold text-xs cursor-pointer"
              >
                Add Songs Now
              </button>
            )}
          </div>
        ) : (
          playlist.songs.map((item, index) => {
            const isThisPlaying = currentSong?.id === item.song.id && isPlaying;
            const songQueue = playlist.songs.map((s) => s.song);

            return (
              <div
                key={item.id}
                onClick={() => playSong(item.song, songQueue)}
                className="grid grid-cols-12 px-6 py-3.5 items-center hover:bg-spotify-card/60 transition-colors border-b border-spotify-border/20 text-sm text-spotify-subtext hover:text-white group cursor-pointer"
              >
                <div className="col-span-1 font-semibold text-spotify-subtext group-hover:text-spotify-green flex items-center gap-1">
                  {isThisPlaying ? (
                    <span className="text-spotify-green font-bold animate-pulse">▶</span>
                  ) : (
                    index + 1
                  )}
                </div>

                <div className="col-span-5 flex items-center gap-3">
                  <img
                    src={item.song.coverUrl || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=600&auto=format&fit=crop'}
                    alt={item.song.title}
                    className="w-10 h-10 object-cover rounded-md"
                  />
                  <div className="truncate">
                    <h4 className={`font-semibold truncate transition-colors ${isThisPlaying ? 'text-spotify-green' : 'text-white group-hover:text-spotify-green'}`}>
                      {item.song.title}
                    </h4>
                    <p className="text-xs text-spotify-subtext truncate">{item.song.artist}</p>
                  </div>
                </div>

                <div className="col-span-3 truncate text-xs text-spotify-subtext">{item.song.album || 'Single'}</div>

                <div className="col-span-1 text-right font-mono text-xs text-spotify-subtext">
                  {formatDuration(item.song.duration)}
                </div>

                {/* Track Order Controls & Remove Button */}
                <div className="col-span-2 flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
                  {isOwner && (
                    <>
                      <button
                        onClick={() => handleMoveTrack(index, 'up')}
                        disabled={index === 0}
                        className="p-1 rounded text-spotify-subtext hover:text-white disabled:opacity-20 transition-colors cursor-pointer opacity-0 group-hover:opacity-100"
                        title="Move Up"
                      >
                        <ChevronUp className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => handleMoveTrack(index, 'down')}
                        disabled={index === playlist.songs.length - 1}
                        className="p-1 rounded text-spotify-subtext hover:text-white disabled:opacity-20 transition-colors cursor-pointer opacity-0 group-hover:opacity-100"
                        title="Move Down"
                      >
                        <ChevronDown className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => handleRemoveSong(item.song.id)}
                        className="p-1 rounded text-spotify-subtext hover:text-red-400 transition-colors cursor-pointer opacity-0 group-hover:opacity-100 ml-1"
                        title="Remove from playlist"
                      >
                        <MinusCircle className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Edit Playlist Modal */}
      {isOwner && (
        <PlaylistModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          onSubmit={handleUpdatePlaylist}
          initialData={playlist}
          isEditing={true}
        />
      )}

      {/* Add Track Modal */}
      {isOwner && (
        <AddTrackToPlaylistModal
          isOpen={isAddTrackModalOpen}
          onClose={() => setIsAddTrackModalOpen(false)}
          playlistId={id}
          existingSongIds={existingSongIds}
          onSongAdded={fetchPlaylistDetail}
        />
      )}
    </div>
  );
};

export default PlaylistDetail;
