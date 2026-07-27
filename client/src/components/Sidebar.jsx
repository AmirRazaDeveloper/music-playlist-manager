import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Search, Library, PlusSquare, Heart, Music, ListMusic, Disc } from 'lucide-react';

const Sidebar = ({ playlists = [], onCreatePlaylist }) => {
  return (
    <aside className="w-64 bg-spotify-black border-r border-spotify-border/40 flex flex-col h-full text-spotify-subtext p-4 select-none shrink-0">
      {/* Brand Logo */}
      <div className="flex items-center gap-3 px-3 py-4 mb-4">
        <div className="w-10 h-10 rounded-full bg-spotify-green flex items-center justify-center text-black shadow-lg shadow-spotify-green/20">
          <Music className="w-6 h-6 fill-current" />
        </div>
        <span className="text-xl font-bold text-white tracking-tight">Spotify Manager</span>
      </div>

      {/* Primary Navigation Links */}
      <div className="space-y-1 mb-6">
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `flex items-center gap-4 px-3 py-3 rounded-lg text-sm font-semibold transition-all duration-200 ${
              isActive
                ? 'bg-spotify-card text-white shadow-md'
                : 'hover:text-white hover:bg-spotify-card/50'
            }`
          }
        >
          <Home className="w-5 h-5" />
          <span>Home</span>
        </NavLink>

        <NavLink
          to="/songs"
          className={({ isActive }) =>
            `flex items-center gap-4 px-3 py-3 rounded-lg text-sm font-semibold transition-all duration-200 ${
              isActive
                ? 'bg-spotify-card text-white shadow-md'
                : 'hover:text-white hover:bg-spotify-card/50'
            }`
          }
        >
          <Disc className="w-5 h-5 text-spotify-green" />
          <span>Song Library</span>
        </NavLink>

        <NavLink
          to="/library"
          className={({ isActive }) =>
            `flex items-center gap-4 px-3 py-3 rounded-lg text-sm font-semibold transition-all duration-200 ${
              isActive
                ? 'bg-spotify-card text-white shadow-md'
                : 'hover:text-white hover:bg-spotify-card/50'
            }`
          }
        >
          <Library className="w-5 h-5" />
          <span>Your Playlists</span>
        </NavLink>

        <NavLink
          to="/favorites"
          className={({ isActive }) =>
            `flex items-center gap-4 px-3 py-3 rounded-lg text-sm font-semibold transition-all duration-200 ${
              isActive
                ? 'bg-spotify-card text-white shadow-md'
                : 'hover:text-white hover:bg-spotify-card/50'
            }`
          }
        >
          <Heart className="w-5 h-5 text-red-500 fill-red-500/20" />
          <span>Liked Songs</span>
        </NavLink>
      </div>

      {/* Playlist Actions */}
      <div className="pt-4 border-t border-spotify-border/40 mb-4">
        <button
          onClick={onCreatePlaylist}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold text-spotify-subtext hover:text-white hover:bg-spotify-card/50 transition-all duration-200 cursor-pointer group"
        >
          <div className="w-6 h-6 rounded bg-spotify-subtext/20 group-hover:bg-spotify-green group-hover:text-black flex items-center justify-center transition-colors">
            <PlusSquare className="w-4 h-4" />
          </div>
          <span>Create Playlist</span>
        </button>
      </div>

      {/* Saved Playlists Quick List */}
      <div className="flex-1 overflow-y-auto space-y-1 pr-1">
        <p className="px-3 text-xs font-bold uppercase tracking-wider text-spotify-subtext/60 mb-2">
          Your Playlists
        </p>

        {playlists.length === 0 ? (
          <p className="px-3 text-xs text-spotify-subtext/60 italic py-2">No playlists yet</p>
        ) : (
          playlists.map((playlist) => (
            <NavLink
              key={playlist.id}
              to={`/playlist/${playlist.id}`}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-md text-sm truncate transition-colors ${
                  isActive
                    ? 'text-spotify-green font-semibold bg-spotify-card/40'
                    : 'hover:text-white'
                }`
              }
            >
              <ListMusic className="w-4 h-4 shrink-0" />
              <span className="truncate">{playlist.name}</span>
            </NavLink>
          ))
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
