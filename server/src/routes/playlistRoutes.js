const express = require('express');
const router = express.Router();
const {
  getPlaylists,
  getPlaylistById,
  createPlaylist,
  updatePlaylist,
  deletePlaylist,
} = require('../controllers/playlistController');
const {
  addSongToPlaylist,
  removeSongFromPlaylist,
  reorderPlaylistSongs,
} = require('../controllers/songController');
const { authenticateToken } = require('../middleware/authMiddleware');

// All playlist endpoints require valid JWT authentication
router.use(authenticateToken);

// Playlist CRUD
router.get('/', getPlaylists);
router.get('/:id', getPlaylistById);
router.post('/', createPlaylist);
router.put('/:id', updatePlaylist);
router.delete('/:id', deletePlaylist);

// Playlist-Song Relationships & Reordering
router.post('/:playlistId/songs', addSongToPlaylist);
router.put('/:playlistId/songs/reorder', reorderPlaylistSongs);
router.delete('/:playlistId/songs/:songId', removeSongFromPlaylist);

module.exports = router;
