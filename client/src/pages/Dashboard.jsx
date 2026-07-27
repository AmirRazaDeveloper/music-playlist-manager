import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAudioPlayer } from '../context/AudioPlayerContext';
import api from '../services/api';
import { Play, Pause, Music, Heart, ListMusic, Plus, Sparkles } from 'lucide-react';
import { CardSkeleton, StatCardSkeleton } from '../components/SkeletonLoader';

const Dashboard = () => {
  const { user } = useAuth();
  const { playSong, currentSong, isPlaying } = useAudioPlayer();

  const [playlists, setPlaylists] = useState([]);
  const [songs, setSongs] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  // Time-of-day greeting generator
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [playlistsRes, songsRes, favoritesRes] = await Promise.allSettled([
          api.get('/playlists'),
          api.get('/songs'),
          api.get('/favorites'),
        ]);

        if (playlistsRes.status === 'fulfilled') {
          setPlaylists(playlistsRes.value.data.playlists || []);
        }
        if (songsRes.status === 'fulfilled') {
          setSongs(songsRes.value.data.songs || []);
        }
        if (favoritesRes.status === 'fulfilled') {
          setFavorites(favoritesRes.value.data.favorites || []);
        }
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  return (
    <div className="space-y-8 pb-12 select-none">
      {/* Header Greeting Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-900/60 via-spotify-card to-spotify-dark border border-spotify-border/40 p-8 shadow-2xl">
        <div className="relative z-10 space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-spotify-green/10 border border-spotify-green/30 text-spotify-green text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Spotify Manager Dashboard</span>
          </div>
          <h1 className="text-4xl font-extrabold text-white tracking-tight">
            {getGreeting()}, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-spotify-subtext max-w-xl text-sm leading-relaxed">
            Welcome to your personal music hub. Manage your custom playlists, explore track recommendations, and play your favorite audio library.
          </p>
        </div>
      </div>

      {/* Stats Summary Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {loading ? (
          <>
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
          </>
        ) : (
          <>
            <div className="bg-spotify-dark/80 backdrop-blur-md border border-spotify-border/40 rounded-2xl p-6 flex items-center gap-4 shadow-xl hover:border-spotify-green/40 transition-colors">
              <div className="w-12 h-12 rounded-xl bg-spotify-green/20 text-spotify-green flex items-center justify-center border border-spotify-green/30">
                <ListMusic className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-bold text-spotify-subtext uppercase tracking-wider">Your Playlists</p>
                <h3 className="text-2xl font-extrabold text-white mt-0.5">{playlists.length}</h3>
              </div>
            </div>

            <div className="bg-spotify-dark/80 backdrop-blur-md border border-spotify-border/40 rounded-2xl p-6 flex items-center gap-4 shadow-xl hover:border-spotify-green/40 transition-colors">
              <div className="w-12 h-12 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center border border-blue-500/30">
                <Music className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-bold text-spotify-subtext uppercase tracking-wider">Total Library Songs</p>
                <h3 className="text-2xl font-extrabold text-white mt-0.5">{songs.length}</h3>
              </div>
            </div>

            <div className="bg-spotify-dark/80 backdrop-blur-md border border-spotify-border/40 rounded-2xl p-6 flex items-center gap-4 shadow-xl hover:border-spotify-green/40 transition-colors">
              <div className="w-12 h-12 rounded-xl bg-red-500/20 text-red-500 flex items-center justify-center border border-red-500/30">
                <Heart className="w-6 h-6 fill-current" />
              </div>
              <div>
                <p className="text-xs font-bold text-spotify-subtext uppercase tracking-wider">Liked Tracks</p>
                <h3 className="text-2xl font-extrabold text-white mt-0.5">{favorites.length}</h3>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Featured Playlists Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-white tracking-tight">Your Playlists</h2>
          <Link to="/library" className="text-xs font-bold text-spotify-green hover:underline uppercase tracking-wider">
            See All
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : playlists.length === 0 ? (
          <div className="bg-spotify-dark border border-spotify-border/40 rounded-2xl p-8 text-center space-y-4">
            <ListMusic className="w-12 h-12 text-spotify-subtext mx-auto" />
            <p className="text-spotify-subtext text-sm">You haven't created any playlists yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {playlists.slice(0, 5).map((playlist) => (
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
                  </div>
                  <h3 className="font-bold text-white text-base truncate">{playlist.name}</h3>
                  <p className="text-xs text-spotify-subtext truncate mt-1">
                    {playlist.description || `${playlist.songs?.length || 0} songs`}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Featured Songs Grid with Audio Play Trigger */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-white tracking-tight">Available Songs</h2>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {songs.map((song) => {
              const isThisPlaying = currentSong?.id === song.id && isPlaying;

              return (
                <div
                  key={song.id}
                  className="group bg-spotify-dark/60 hover:bg-spotify-card border border-spotify-border/40 hover:border-spotify-border/80 rounded-xl p-3.5 transition-all duration-300 shadow-md relative"
                >
                  <div className="relative aspect-square rounded-lg overflow-hidden mb-3 bg-spotify-card">
                    <img
                      src={song.coverUrl || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=600&auto=format&fit=crop'}
                      alt={song.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <button
                      onClick={() => playSong(song, songs)}
                      className="absolute bottom-2 right-2 w-10 h-10 rounded-full bg-spotify-green text-black flex items-center justify-center shadow-2xl opacity-0 group-hover:opacity-100 transition-all duration-300 cursor-pointer hover:scale-105"
                      title={isThisPlaying ? 'Pause' : 'Play Song'}
                    >
                      {isThisPlaying ? (
                        <Pause className="w-5 h-5 fill-current" />
                      ) : (
                        <Play className="w-5 h-5 fill-current translate-x-0.5" />
                      )}
                    </button>
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded text-[10px] font-bold bg-black/60 text-spotify-green backdrop-blur-md">
                      {song.genre}
                    </span>
                  </div>
                  <h4 className="font-semibold text-white text-sm truncate">{song.title}</h4>
                  <p className="text-xs text-spotify-subtext truncate mt-0.5">{song.artist}</p>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

export default Dashboard;
