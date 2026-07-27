const prisma = require('../lib/prisma');

/**
 * Get all playlists for the authenticated user (and public playlists)
 * GET /api/playlists
 */
const getPlaylists = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const playlists = await prisma.playlist.findMany({
      where: {
        OR: [
          { userId: userId },
          { isPublic: true },
        ],
      },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
        songs: {
          include: {
            song: true,
          },
          orderBy: {
            order: 'asc',
          },
        },
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });

    return res.json({ playlists });
  } catch (error) {
    next(error);
  }
};

/**
 * Get a single playlist by ID with ordered tracks
 * GET /api/playlists/:id
 */
const getPlaylistById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const playlist = await prisma.playlist.findUnique({
      where: { id },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
        songs: {
          include: {
            song: true,
          },
          orderBy: {
            order: 'asc',
          },
        },
      },
    });

    if (!playlist) {
      return res.status(404).json({ error: 'Playlist not found.' });
    }

    // Access check: Only owner can view if private
    if (!playlist.isPublic && playlist.userId !== userId) {
      return res.status(403).json({ error: 'Access denied to this private playlist.' });
    }

    return res.json({ playlist });
  } catch (error) {
    next(error);
  }
};

/**
 * Create a new playlist
 * POST /api/playlists
 */
const createPlaylist = async (req, res, next) => {
  try {
    const { name, description, coverUrl, isPublic } = req.body;
    const userId = req.user.id;

    if (!name || name.trim() === '') {
      return res.status(400).json({ error: 'Playlist name is required.' });
    }

    const playlist = await prisma.playlist.create({
      data: {
        name: name.trim(),
        description: description ? description.trim() : null,
        coverUrl: coverUrl ? coverUrl.trim() : 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?q=80&w=600&auto=format&fit=crop',
        isPublic: isPublic !== undefined ? Boolean(isPublic) : true,
        userId: userId,
      },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
        songs: true,
      },
    });

    return res.status(201).json({
      message: 'Playlist created successfully',
      playlist,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update an existing playlist
 * PUT /api/playlists/:id
 */
const updatePlaylist = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description, coverUrl, isPublic } = req.body;
    const userId = req.user.id;

    // Verify playlist existence and ownership
    const existingPlaylist = await prisma.playlist.findUnique({
      where: { id },
    });

    if (!existingPlaylist) {
      return res.status(404).json({ error: 'Playlist not found.' });
    }

    if (existingPlaylist.userId !== userId) {
      return res.status(403).json({ error: 'You do not have permission to edit this playlist.' });
    }

    const updatedPlaylist = await prisma.playlist.update({
      where: { id },
      data: {
        ...(name && { name: name.trim() }),
        ...(description !== undefined && { description: description ? description.trim() : null }),
        ...(coverUrl !== undefined && { coverUrl: coverUrl ? coverUrl.trim() : null }),
        ...(isPublic !== undefined && { isPublic: Boolean(isPublic) }),
      },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
        songs: {
          include: { song: true },
          orderBy: { order: 'asc' },
        },
      },
    });

    return res.json({
      message: 'Playlist updated successfully',
      playlist: updatedPlaylist,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a playlist
 * DELETE /api/playlists/:id
 */
const deletePlaylist = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const existingPlaylist = await prisma.playlist.findUnique({
      where: { id },
    });

    if (!existingPlaylist) {
      return res.status(404).json({ error: 'Playlist not found.' });
    }

    if (existingPlaylist.userId !== userId) {
      return res.status(403).json({ error: 'You do not have permission to delete this playlist.' });
    }

    await prisma.playlist.delete({
      where: { id },
    });

    return res.json({
      message: 'Playlist deleted successfully',
      id,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPlaylists,
  getPlaylistById,
  createPlaylist,
  updatePlaylist,
  deletePlaylist,
};
