const prisma = require('../lib/prisma');

/**
 * Get all favorite/liked songs for the authenticated user
 * GET /api/favorites
 */
const getFavorites = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const favorites = await prisma.favoriteSong.findMany({
      where: { userId },
      include: {
        song: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return res.json({ favorites });
  } catch (error) {
    next(error);
  }
};

/**
 * Mark a song as favorite/liked
 * POST /api/favorites/:songId
 */
const addFavorite = async (req, res, next) => {
  try {
    const { songId } = req.params;
    const userId = req.user.id;

    // Check if song exists
    const song = await prisma.song.findUnique({
      where: { id: songId },
    });

    if (!song) {
      return res.status(404).json({ error: 'Song not found.' });
    }

    // Check if already favorited
    const existingFavorite = await prisma.favoriteSong.findUnique({
      where: {
        userId_songId: {
          userId,
          songId,
        },
      },
    });

    if (existingFavorite) {
      return res.status(409).json({ message: 'Song is already in your favorites.' });
    }

    const favorite = await prisma.favoriteSong.create({
      data: {
        userId,
        songId,
      },
      include: {
        song: true,
      },
    });

    return res.status(201).json({
      message: 'Added to favorites',
      favorite,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Remove a song from favorites
 * DELETE /api/favorites/:songId
 */
const removeFavorite = async (req, res, next) => {
  try {
    const { songId } = req.params;
    const userId = req.user.id;

    await prisma.favoriteSong.delete({
      where: {
        userId_songId: {
          userId,
          songId,
        },
      },
    });

    return res.json({
      message: 'Removed from favorites',
      songId,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getFavorites,
  addFavorite,
  removeFavorite,
};
