import React, { useState, useEffect } from 'react';
import { X, Music, Disc, Clock, Link as LinkIcon, Image as ImageIcon, Loader2 } from 'lucide-react';

const SongModal = ({ isOpen, onClose, onSubmit, initialData = null, isEditing = false }) => {
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [album, setAlbum] = useState('');
  const [duration, setDuration] = useState(210);
  const [genre, setGenre] = useState('Pop');
  const [coverUrl, setCoverUrl] = useState('');
  const [audioUrl, setAudioUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const GENRES = ['Pop', 'Rock', 'Lo-Fi', 'Synthwave', 'Acoustic', 'Electronic', 'Jazz', 'Hip-Hop', 'Classical'];

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title || '');
      setArtist(initialData.artist || '');
      setAlbum(initialData.album || '');
      setDuration(initialData.duration || 210);
      setGenre(initialData.genre || 'Pop');
      setCoverUrl(initialData.coverUrl || '');
      setAudioUrl(initialData.audioUrl || '');
    } else {
      setTitle('');
      setArtist('');
      setAlbum('');
      setDuration(210);
      setGenre('Pop');
      setCoverUrl('https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=600&auto=format&fit=crop');
      setAudioUrl('https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3');
    }
    setError('');
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !artist.trim() || !audioUrl.trim()) {
      setError('Title, Artist, and Audio URL are required.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      await onSubmit({
        title,
        artist,
        album,
        duration: Number(duration),
        genre,
        coverUrl,
        audioUrl,
      });
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save song.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-spotify-dark border border-spotify-border rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-6 relative">
        <div className="flex items-center justify-between border-b border-spotify-border/40 pb-4">
          <h2 className="text-xl font-bold text-white">
            {isEditing ? 'Edit Song Details' : 'Add New Song to Library'}
          </h2>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-spotify-subtext hover:text-white hover:bg-spotify-card transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="bg-red-900/30 border border-red-500/50 text-red-300 px-4 py-2.5 rounded-lg text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-spotify-subtext mb-1.5">
                Song Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Midnight City Lights"
                className="w-full bg-spotify-card border border-spotify-border/60 rounded-lg px-4 py-2.5 text-sm text-white placeholder-spotify-subtext focus:outline-none focus:ring-2 focus:ring-spotify-green transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-spotify-subtext mb-1.5">
                Artist *
              </label>
              <input
                type="text"
                required
                value={artist}
                onChange={(e) => setArtist(e.target.value)}
                placeholder="Neon Wave"
                className="w-full bg-spotify-card border border-spotify-border/60 rounded-lg px-4 py-2.5 text-sm text-white placeholder-spotify-subtext focus:outline-none focus:ring-2 focus:ring-spotify-green transition-all"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-spotify-subtext mb-1.5">
                Album
              </label>
              <input
                type="text"
                value={album}
                onChange={(e) => setAlbum(e.target.value)}
                placeholder="Synthwave Dreams"
                className="w-full bg-spotify-card border border-spotify-border/60 rounded-lg px-4 py-2.5 text-sm text-white placeholder-spotify-subtext focus:outline-none focus:ring-2 focus:ring-spotify-green transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-spotify-subtext mb-1.5">
                Genre
              </label>
              <select
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
                className="w-full bg-spotify-card border border-spotify-border/60 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-spotify-green transition-all"
              >
                {GENRES.map((g) => (
                  <option key={g} value={g} className="bg-spotify-card text-white">
                    {g}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-spotify-subtext mb-1.5">
              Duration (seconds)
            </label>
            <input
              type="number"
              min="10"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full bg-spotify-card border border-spotify-border/60 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-spotify-green transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-spotify-subtext mb-1.5">
              Cover Image URL
            </label>
            <input
              type="url"
              value={coverUrl}
              onChange={(e) => setCoverUrl(e.target.value)}
              placeholder="https://images.unsplash.com/..."
              className="w-full bg-spotify-card border border-spotify-border/60 rounded-lg px-4 py-2.5 text-sm text-white placeholder-spotify-subtext focus:outline-none focus:ring-2 focus:ring-spotify-green transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-spotify-subtext mb-1.5">
              Audio Stream URL *
            </label>
            <input
              type="url"
              required
              value={audioUrl}
              onChange={(e) => setAudioUrl(e.target.value)}
              placeholder="https://.../*.mp3"
              className="w-full bg-spotify-card border border-spotify-border/60 rounded-lg px-4 py-2.5 text-sm text-white placeholder-spotify-subtext focus:outline-none focus:ring-2 focus:ring-spotify-green transition-all font-mono text-xs"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-spotify-border/40">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-full text-sm font-semibold text-spotify-subtext hover:text-white transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 rounded-full text-sm font-bold bg-spotify-green hover:bg-spotify-hover text-black transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Saving...
                </>
              ) : isEditing ? (
                'Save Song'
              ) : (
                'Add to Library'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SongModal;
