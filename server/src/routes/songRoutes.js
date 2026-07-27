const express = require('express');
const router = express.Router();
const {
  getSongs,
  getSongById,
  createSong,
  updateSong,
  deleteSong,
  addSongToPlaylist,
  removeSongFromPlaylist,
} = require('../controllers/songController');
const { authenticateToken } = require('../middleware/authMiddleware');

// All song endpoints require JWT authentication
router.use(authenticateToken);

// Song Library Routes
router.get('/', getSongs);
router.get('/:id', getSongById);
router.post('/', createSong);
router.put('/:id', updateSong);
router.delete('/:id', deleteSong);

module.exports = router;
