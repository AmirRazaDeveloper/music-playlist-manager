import React, { useState, useEffect } from 'react';
import { X, Image as ImageIcon, Globe, Lock, Loader2 } from 'lucide-react';

const PlaylistModal = ({ isOpen, onClose, onSubmit, initialData = null, isEditing = false }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialData) {
      setName(initialData.name || '');
      setDescription(initialData.description || '');
      setCoverUrl(initialData.coverUrl || '');
      setIsPublic(initialData.isPublic !== undefined ? initialData.isPublic : true);
    } else {
      setName('');
      setDescription('');
      setCoverUrl('https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?q=80&w=600&auto=format&fit=crop');
      setIsPublic(true);
    }
    setError('');
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Playlist name is required.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      await onSubmit({ name, description, coverUrl, isPublic });
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save playlist.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-spotify-dark border border-spotify-border rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-6 relative">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-spotify-border/40 pb-4">
          <h2 className="text-xl font-bold text-white">
            {isEditing ? 'Edit Playlist Details' : 'Create New Playlist'}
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
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-spotify-subtext mb-1.5">
              Playlist Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Chill Lo-Fi Beats"
              className="w-full bg-spotify-card border border-spotify-border/60 rounded-lg px-4 py-2.5 text-sm text-white placeholder-spotify-subtext focus:outline-none focus:ring-2 focus:ring-spotify-green transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-spotify-subtext mb-1.5">
              Description (Optional)
            </label>
            <textarea
              rows="3"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add an optional description..."
              className="w-full bg-spotify-card border border-spotify-border/60 rounded-lg px-4 py-2.5 text-sm text-white placeholder-spotify-subtext focus:outline-none focus:ring-2 focus:ring-spotify-green transition-all resize-none"
            ></textarea>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-spotify-subtext mb-1.5">
              Cover Image URL
            </label>
            <div className="relative">
              <ImageIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-spotify-subtext" />
              <input
                type="url"
                value={coverUrl}
                onChange={(e) => setCoverUrl(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                className="w-full pl-9 pr-4 py-2.5 bg-spotify-card border border-spotify-border/60 rounded-lg text-sm text-white placeholder-spotify-subtext focus:outline-none focus:ring-2 focus:ring-spotify-green transition-all"
              />
            </div>
          </div>

          {/* Visibility Toggle */}
          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-2">
              {isPublic ? (
                <Globe className="w-4 h-4 text-spotify-green" />
              ) : (
                <Lock className="w-4 h-4 text-yellow-400" />
              )}
              <span className="text-sm font-medium text-white">
                {isPublic ? 'Public Playlist' : 'Private Playlist'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsPublic(!isPublic)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                isPublic ? 'bg-spotify-green' : 'bg-spotify-card'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-black transition-transform ${
                  isPublic ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Footer Buttons */}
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
              ) : (
                isEditing ? 'Save Changes' : 'Create Playlist'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PlaylistModal;
