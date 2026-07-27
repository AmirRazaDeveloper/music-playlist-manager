const prisma = require('../lib/prisma');

/**
 * Get all songs with optional search query filter
 * GET /api/songs?search=query&genre=pop
 */
const getSongs = async (req, res, next) => {
  try {
    const { search, genre } = req.query;

    const whereClause = {};

    if (search && search.trim() !== '') {
      const query = search.trim();
      whereClause.OR = [
        { title: { contains: query } },
        { artist: { contains: query } },
        { album: { contains: query } },
      ];
    }

    if (genre && genre.trim() !== '' && genre !== 'All') {
      whereClause.genre = { equals: genre.trim() };
    }

    const songs = await prisma.song.findMany({
      where: whereClause,
      orderBy: {
        createdAt: 'desc',
      },
    });

    return res.json({ songs });
  } catch (error) {
    next(error);
  }
};

/**
 * Get single song by ID
 * GET /api/songs/:id
 */
const getSongById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const song = await prisma.song.findUnique({
      where: { id },
    });

    if (!song) {
      return res.status(404).json({ error: 'Song not found.' });
    }

    return res.json({ song });
  } catch (error) {
    next(error);
  }
};

/**
 * Create a new song track in the system library
 * POST /api/songs
 */
const createSong = async (req, res, next) => {
  try {
    const { title, artist, album, duration, coverUrl, audioUrl, genre } = req.body;

    if (!title || !artist || !audioUrl) {
      return res.status(400).json({ error: 'Title, artist, and audio URL are required.' });
    }

    const song = await prisma.song.create({
      data: {
        title: title.trim(),
        artist: artist.trim(),
        album: album ? album.trim() : 'Single',
        duration: Number(duration) || 180,
        coverUrl: coverUrl ? coverUrl.trim() : 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=600&auto=format&fit=crop',
        audioUrl: audioUrl.trim(),
        genre: genre ? genre.trim() : 'Pop',
      },
    });

    return res.status(201).json({
      message: 'Song added to library successfully',
      song,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update an existing song
 * PUT /api/songs/:id
 */
const updateSong = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, artist, album, duration, coverUrl, audioUrl, genre } = req.body;

    const existingSong = await prisma.song.findUnique({
      where: { id },
    });

    if (!existingSong) {
      return res.status(404).json({ error: 'Song not found.' });
    }

    const updatedSong = await prisma.song.update({
      where: { id },
      data: {
        ...(title && { title: title.trim() }),
        ...(artist && { artist: artist.trim() }),
        ...(album !== undefined && { album: album ? album.trim() : 'Single' }),
        ...(duration !== undefined && { duration: Number(duration) }),
        ...(coverUrl !== undefined && { coverUrl: coverUrl ? coverUrl.trim() : null }),
        ...(audioUrl && { audioUrl: audioUrl.trim() }),
        ...(genre && { genre: genre.trim() }),
      },
    });

    return res.json({
      message: 'Song updated successfully',
      song: updatedSong,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a song from the library
 * DELETE /api/songs/:id
 */
const deleteSong = async (req, res, next) => {
  try {
    const { id } = req.params;

    const existingSong = await prisma.song.findUnique({
      where: { id },
    });

    if (!existingSong) {
      return res.status(404).json({ error: 'Song not found.' });
    }

    await prisma.song.delete({
      where: { id },
    });

    return res.json({
      message: 'Song deleted successfully',
      id,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Add a song to a playlist
 * POST /api/playlists/:playlistId/songs
 */
const addSongToPlaylist = async (req, res, next) => {
  try {
    const { playlistId } = req.params;
    const { songId } = req.body;
    const userId = req.user.id;

    if (!songId) {
      return res.status(400).json({ error: 'Song ID is required.' });
    }

    const playlist = await prisma.playlist.findUnique({
      where: { id: playlistId },
      include: { songs: true },
    });

    if (!playlist) {
      return res.status(404).json({ error: 'Playlist not found.' });
    }

    if (playlist.userId !== userId) {
      return res.status(403).json({ error: 'You do not have permission to modify this playlist.' });
    }

    const existingRelation = await prisma.playlistSong.findUnique({
      where: {
        playlistId_songId: {
          playlistId,
          songId,
        },
      },
    });

    if (existingRelation) {
      return res.status(409).json({ error: 'This song is already in the playlist.' });
    }

    const nextOrder = playlist.songs.length + 1;

    const playlistSong = await prisma.playlistSong.create({
      data: {
        playlistId,
        songId,
        order: nextOrder,
      },
      include: {
        song: true,
      },
    });

    return res.status(201).json({
      message: 'Song added to playlist successfully',
      playlistSong,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Remove a song from a playlist
 * DELETE /api/playlists/:playlistId/songs/:songId
 */
const removeSongFromPlaylist = async (req, res, next) => {
  try {
    const { playlistId, songId } = req.params;
    const userId = req.user.id;

    const playlist = await prisma.playlist.findUnique({
      where: { id: playlistId },
    });

    if (!playlist) {
      return res.status(404).json({ error: 'Playlist not found.' });
    }

    if (playlist.userId !== userId) {
      return res.status(403).json({ error: 'You do not have permission to modify this playlist.' });
    }

    await prisma.playlistSong.delete({
      where: {
        playlistId_songId: {
          playlistId,
          songId,
        },
      },
    });

    return res.json({
      message: 'Song removed from playlist successfully',
      playlistId,
      songId,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Reorder songs within a playlist
 * PUT /api/playlists/:playlistId/songs/reorder
 */
const reorderPlaylistSongs = async (req, res, next) => {
  try {
    const { playlistId } = req.params;
    const { songOrders } = req.body; // Array of { songId, order }
    const userId = req.user.id;

    const playlist = await prisma.playlist.findUnique({
      where: { id: playlistId },
    });

    if (!playlist) {
      return res.status(404).json({ error: 'Playlist not found.' });
    }

    if (playlist.userId !== userId) {
      return res.status(403).json({ error: 'You do not have permission to modify this playlist.' });
    }

    // Execute Prisma transaction to update track positions
    const updatePromises = songOrders.map(({ songId, order }) =>
      prisma.playlistSong.update({
        where: {
          playlistId_songId: {
            playlistId,
            songId,
          },
        },
        data: { order },
      })
    );

    await prisma.$transaction(updatePromises);

    return res.json({ message: 'Playlist tracks reordered successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSongs,
  getSongById,
  createSong,
  updateSong,
  deleteSong,
  addSongToPlaylist,
  removeSongFromPlaylist,
  reorderPlaylistSongs,
};
