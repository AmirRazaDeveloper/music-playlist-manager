const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

const authRoutes = require('./routes/authRoutes');
const playlistRoutes = require('./routes/playlistRoutes');
const songRoutes = require('./routes/songRoutes');
const favoriteRoutes = require('./routes/favoriteRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Global Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/playlists', playlistRoutes);
app.use('/api/songs', songRoutes);
app.use('/api/favorites', favoriteRoutes);

// Root Welcome Endpoint (Fixes "Cannot GET /" error)
app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    message: '🎵 Welcome to Music Playlist Manager REST API',
    endpoints: {
      health: '/api/health',
      auth: '/api/auth',
      playlists: '/api/playlists',
      songs: '/api/songs',
      favorites: '/api/favorites',
    },
  });
});

// Basic Health Check Endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Music Playlist Manager API is running smoothly',
    timestamp: new Date().toISOString(),
  });
});

// Global Error Handler Middleware
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error',
  });
});

// Start Server
app.listen(PORT, () => {
  console.log(`🎵 Server running on port ${PORT} (http://localhost:${PORT})`);
});
