import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Search, ChevronLeft, ChevronRight, User, LogOut, Shield } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Navbar = ({ searchQuery = '', setSearchQuery, showSearch = false }) => {
  const { user, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <header className="h-16 bg-spotify-dark/90 backdrop-blur-md border-b border-spotify-border/40 px-6 flex items-center justify-between sticky top-0 z-30 select-none">
      {/* Navigation Buttons + Optional Search Input */}
      <div className="flex items-center gap-4 flex-1 max-w-xl">
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate(-1)}
            className="w-8 h-8 rounded-full bg-black/40 hover:bg-black/80 flex items-center justify-center text-white transition-colors cursor-pointer"
            title="Go Back"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={() => navigate(1)}
            className="w-8 h-8 rounded-full bg-black/40 hover:bg-black/80 flex items-center justify-center text-white transition-colors cursor-pointer"
            title="Go Forward"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Global Search Field */}
        {showSearch && setSearchQuery && (
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-spotify-subtext" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search songs, artists, or albums..."
              className="w-full bg-spotify-card border border-spotify-border/60 rounded-full pl-9 pr-4 py-2 text-sm text-white placeholder-spotify-subtext focus:outline-none focus:ring-2 focus:ring-spotify-green transition-all"
            />
          </div>
        )}
      </div>

      {/* User Profile Menu */}
      <div className="relative">
        <button
          onClick={() => setDropdownOpen(!dropdownOpen)}
          className="flex items-center gap-2 p-1.5 pr-3 rounded-full bg-black/60 hover:bg-spotify-card border border-spotify-border/40 transition-all cursor-pointer group"
        >
          <div className="w-7 h-7 rounded-full bg-spotify-green text-black font-bold flex items-center justify-center text-xs shadow-md">
            {user?.name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <span className="text-sm font-semibold text-white group-hover:text-spotify-green transition-colors">
            {user?.name || 'User'}
          </span>
        </button>

        {/* Dropdown Menu */}
        {dropdownOpen && (
          <div
            className="absolute right-0 mt-2 w-48 bg-spotify-card border border-spotify-border rounded-xl shadow-2xl py-1 z-50 animate-in fade-in zoom-in-95 duration-100"
            onClick={() => setDropdownOpen(false)}
          >
            <div className="px-4 py-2 border-b border-spotify-border/40">
              <p className="text-xs text-spotify-subtext font-semibold uppercase">Signed in as</p>
              <p className="text-xs text-white truncate font-medium">{user?.email}</p>
            </div>

            <button
              onClick={logout}
              className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition-colors text-left cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Log out</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
