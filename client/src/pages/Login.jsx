import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Music, Lock, Mail, AlertCircle, Loader2 } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    setIsSubmitting(true);
    const result = await login(email, password);
    setIsSubmitting(false);

    if (result.success) {
      navigate('/');
    } else {
      setError(result.error);
    }
  };

  const handleFillDemo = () => {
    setEmail('alex@example.com');
    setPassword('password123');
    setError('');
  };

  return (
    <div className="min-h-screen bg-spotify-black text-white flex flex-col justify-center items-center px-4 sm:px-6 lg:px-8">
      {/* Header / Logo */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-spotify-dark border border-spotify-border shadow-xl mb-4">
          <Music className="w-8 h-8 text-spotify-green" />
        </div>
        <h2 className="text-3xl font-extrabold tracking-tight">Log in to Spotify Manager</h2>
        <p className="mt-2 text-sm text-spotify-subtext">
          Manage your playlists, songs, and favorite tracks.
        </p>
      </div>

      {/* Login Card */}
      <div className="w-full max-w-md bg-spotify-dark border border-spotify-border rounded-2xl p-8 shadow-2xl">
        {error && (
          <div className="mb-6 bg-red-900/30 border border-red-500/50 text-red-300 px-4 py-3 rounded-lg text-sm flex items-center gap-3">
            <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-400" />
            <span>{error}</span>
          </div>
        )}

        <form className="space-y-6" onSubmit={handleSubmit}>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-spotify-subtext mb-2">
              Email address
            </label>
            <div className="relative rounded-lg shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-spotify-subtext">
                <Mail className="h-5 w-5" />
              </div>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-spotify-card border border-spotify-border rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-spotify-green focus:border-transparent text-sm transition-all"
                placeholder="alex@example.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-spotify-subtext mb-2">
              Password
            </label>
            <div className="relative rounded-lg shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-spotify-subtext">
                <Lock className="h-5 w-5" />
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-spotify-card border border-spotify-border rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-spotify-green focus:border-transparent text-sm transition-all"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-spotify-green hover:bg-spotify-hover text-black font-bold py-3.5 px-4 rounded-full shadow-lg transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Logging in...
              </>
            ) : (
              'LOG IN'
            )}
          </button>
        </form>

        {/* Demo Quick Login Helper */}
        <div className="mt-6 pt-6 border-t border-spotify-border text-center">
          <button
            type="button"
            onClick={handleFillDemo}
            className="text-xs font-semibold text-spotify-green hover:underline cursor-pointer"
          >
            ⚡ Auto-fill Demo Credentials (alex@example.com)
          </button>
        </div>
      </div>

      {/* Footer Link to Register */}
      <p className="mt-8 text-center text-sm text-spotify-subtext">
        Don't have an account?{' '}
        <Link to="/register" className="font-semibold text-white hover:text-spotify-green underline transition-colors">
          Sign up for free
        </Link>
      </p>
    </div>
  );
};

export default Login;
