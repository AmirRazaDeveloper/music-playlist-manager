const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Clean existing database records
  await prisma.favoriteSong.deleteMany({});
  await prisma.playlistSong.deleteMany({});
  await prisma.playlist.deleteMany({});
  await prisma.song.deleteMany({});
  await prisma.user.deleteMany({});

  // Create Demo User (Password: password123)
  const hashedPassword = await bcrypt.hash('password123', 10);
  const demoUser = await prisma.user.create({
    data: {
      name: 'Alex Rivera',
      email: 'alex@example.com',
      password: hashedPassword,
    },
  });

  console.log(`👤 Created Demo User: ${demoUser.email} (Password: password123)`);

  // Initial Sample Songs with streamable MP3 audio URLs and cover artwork
  const sampleSongs = [
    {
      title: 'Midnight City Lights',
      artist: 'Neon Wave',
      album: 'Synthwave Dreams',
      duration: 215, // 3:35
      coverUrl: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?q=80&w=600&auto=format&fit=crop',
      audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
      genre: 'Synthwave',
    },
    {
      title: 'Acoustic Morning Breeze',
      artist: 'Luna Woods',
      album: 'Unplugged Sessions',
      duration: 184, // 3:04
      coverUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=600&auto=format&fit=crop',
      audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
      genre: 'Acoustic',
    },
    {
      title: 'Cyberpunk Odyssey',
      artist: 'Vektor Prime',
      album: 'Neon Horizon',
      duration: 240, // 4:00
      coverUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?q=80&w=600&auto=format&fit=crop',
      audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
      genre: 'Electronic',
    },
    {
      title: 'Golden Sunset Chill',
      artist: 'Solar Groove',
      album: 'Lo-Fi Beats to Relax',
      duration: 195, // 3:15
      coverUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=600&auto=format&fit=crop',
      audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
      genre: 'Lo-Fi',
    },
    {
      title: 'Electric Velocity',
      artist: 'Pulse Rider',
      album: 'High Voltage',
      duration: 228, // 3:48
      coverUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=600&auto=format&fit=crop',
      audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
      genre: 'Rock',
    },
    {
      title: 'Velvet Midnight Jazz',
      artist: 'The Miles Trio',
      album: 'Late Night Coffee',
      duration: 260, // 4:20
      coverUrl: 'https://images.unsplash.com/photo-1511192336575-5a79af67a629?q=80&w=600&auto=format&fit=crop',
      audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3',
      genre: 'Jazz',
    },
  ];

  const createdSongs = [];
  for (const songData of sampleSongs) {
    const song = await prisma.song.create({ data: songData });
    createdSongs.push(song);
  }

  console.log(`🎶 Created ${createdSongs.length} sample songs.`);

  // Create Default Demo Playlist
  const demoPlaylist = await prisma.playlist.create({
    data: {
      name: 'Synth & Lo-Fi Favorites',
      description: 'My favorite tracks for late-night coding sessions',
      coverUrl: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?q=80&w=600&auto=format&fit=crop',
      userId: demoUser.id,
      songs: {
        create: [
          { songId: createdSongs[0].id, order: 1 },
          { songId: createdSongs[3].id, order: 2 },
          { songId: createdSongs[2].id, order: 3 },
        ],
      },
    },
  });

  console.log(`📜 Created Playlist "${demoPlaylist.name}" with 3 tracks.`);

  // Add a Favorite Song for Demo User
  await prisma.favoriteSong.create({
    data: {
      userId: demoUser.id,
      songId: createdSongs[0].id,
    },
  });

  console.log('❤️ Favorited first song for demo user.');
  console.log('✅ Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
