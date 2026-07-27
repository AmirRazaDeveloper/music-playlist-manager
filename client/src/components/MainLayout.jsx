import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import PlaylistModal from './PlaylistModal';
import AudioPlayer from './AudioPlayer';
import { AudioPlayerProvider } from '../context/AudioPlayerContext';
import api from '../services/api';

const MainLayoutContent = ({ children, searchQuery, setSearchQuery, showSearch = false }) => {
  const [playlists, setPlaylists] = useState([]);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const fetchPlaylists = async () => {
    try {
      const res = await api.get('/playlists');
      setPlaylists(res.data.playlists || []);
    } catch (err) {
      console.error('Failed to load playlists for sidebar:', err);
    }
  };

  useEffect(() => {
    fetchPlaylists();
  }, []);

  const handleCreatePlaylist = async (newPlaylistData) => {
    const res = await api.post('/playlists', newPlaylistData);
    setPlaylists([res.data.playlist, ...playlists]);
  };

  return (
    <div className="flex h-screen bg-spotify-black text-white overflow-hidden font-sans relative">
      {/* Left Navigation Sidebar */}
      <Sidebar playlists={playlists} onCreatePlaylist={() => setIsCreateModalOpen(true)} />

      {/* Main Viewport */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden bg-gradient-to-b from-spotify-dark/80 via-spotify-black to-spotify-black pb-20">
        <Navbar searchQuery={searchQuery} setSearchQuery={setSearchQuery} showSearch={showSearch} />

        <main className="flex-1 overflow-y-auto px-8 py-6">
          {children}
        </main>
      </div>

      {/* Global Bottom Audio Player */}
      <AudioPlayer />

      {/* Global Create Playlist Modal */}
      <PlaylistModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={handleCreatePlaylist}
        isEditing={false}
      />
    </div>
  );
};

const MainLayout = (props) => {
  return (
    <AudioPlayerProvider>
      <MainLayoutContent {...props} />
    </AudioPlayerProvider>
  );
};

export default MainLayout;
