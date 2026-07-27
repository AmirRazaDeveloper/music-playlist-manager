const express = require('express');
const router = express.Router();
const {
  getFavorites,
  addFavorite,
  removeFavorite,
} = require('../controllers/favoriteController');
const { authenticateToken } = require('../middleware/authMiddleware');

// Protect all favorite routes
router.use(authenticateToken);

router.get('/', getFavorites);
router.post('/:songId', addFavorite);
router.delete('/:songId', removeFavorite);

module.exports = router;
