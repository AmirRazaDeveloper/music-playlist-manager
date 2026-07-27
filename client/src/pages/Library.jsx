import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import PlaylistModal from '../components/PlaylistModal';
import { useToast } from '../context/ToastContext';
import { ListMusic, Plus, Play, Globe, Lock } from 'lucide-react';
import { CardSkeleton } from '../components/SkeletonLoader';

const Library = () => {
  const { showToast } = useToast();
  const [playlists, setPlaylists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const fetchPlaylists = async () => {
    try {
      setLoading(true);
      const res = await api.get('/playlists');
      setPlaylists(res.data.playlists || []);
    } catch (err) {
      console.error('Failed to load playlists:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlaylists();
  }, []);

  const handleCreatePlaylist = async (newPlaylistData) => {
    const res = await api.post('/playlists', newPlaylistData);
    setPlaylists([res.data.playlist, ...playlists]);
    showToast(`Created playlist "${res.data.playlist.name}"`, 'success');
  };

  return (
    <div className="space-y-6 pb-12 select-none">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Your Music Library</h1>
          <p className="text-sm text-spotify-subtext mt-1">Browse, organize, and manage your playlist collections.</p>
        </div>

        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-spotify-green hover:bg-spotify-hover text-black font-bold text-sm shadow-xl transition-all cursor-pointer"
        >
          <Plus className="w-5 h-5" />
          <span>New Playlist</span>
        </button>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : playlists.length === 0 ? (
        <div className="bg-spotify-dark border border-spotify-border p-12 rounded-3xl text-center space-y-4">
          <ListMusic className="w-16 h-16 text-spotify-subtext mx-auto" />
          <h3 className="text-xl font-bold text-white">Your library is empty</h3>
          <p className="text-sm text-spotify-subtext">Create your first playlist to start adding your favorite tracks.</p>
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="px-6 py-2.5 rounded-full bg-spotify-green text-black font-bold text-sm cursor-pointer"
          >
            Create Playlist
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {playlists.map((playlist) => (
            <Link
              key={playlist.id}
              to={`/playlist/${playlist.id}`}
              className="group bg-spotify-dark/60 hover:bg-spotify-card border border-spotify-border/40 hover:border-spotify-border/80 rounded-2xl p-4 transition-all duration-300 shadow-lg relative flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-square rounded-xl overflow-hidden mb-4 bg-spotify-card border border-spotify-border/40">
                  <img
                    src={playlist.coverUrl || 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?q=80&w=600&auto=format&fit=crop'}
                    alt={playlist.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <button className="absolute bottom-3 right-3 w-12 h-12 rounded-full bg-spotify-green text-black flex items-center justify-center shadow-2xl opacity-0 group-hover:opacity-100 group-hover:translate-y-0 translate-y-3 transition-all duration-300 cursor-pointer hover:scale-105">
                    <Play className="w-6 h-6 fill-current translate-x-0.5" />
                  </button>
                </div>
                <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-spotify-green mb-1">
                  {playlist.isPublic ? <Globe className="w-3 h-3" /> : <Lock className="w-3 h-3 text-yellow-400" />}
                  <span>{playlist.isPublic ? 'Public' : 'Private'}</span>
                </div>
                <h3 className="font-bold text-white text-base truncate">{playlist.name}</h3>
                <p className="text-xs text-spotify-subtext truncate mt-1">
                  {playlist.description || `${playlist.songs?.length || 0} tracks`}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Create Modal */}
      <PlaylistModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={handleCreatePlaylist}
        isEditing={false}
      />
    </div>
  );
};

export default Library;
