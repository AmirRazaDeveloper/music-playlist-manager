# 🎵 Spotify-Inspired Music Playlist Manager

A portfolio-quality, full-stack **Music Playlist Manager** web application built with a modern React frontend, Tailwind CSS v4 styling, Node.js + Express REST API backend, and SQLite database powered by Prisma ORM.

![Tech Stack](https://img.shields.io/badge/React-19-blue?style=flat-square&logo=react)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38bdf8?style=flat-square&logo=tailwindcss)
![Node.js](https://img.shields.io/badge/Node.js-v24-green?style=flat-square&logo=nodedotjs)
![Express](https://img.shields.io/badge/Express-4.21-lightgrey?style=flat-square&logo=express)
![Prisma](https://img.shields.io/badge/Prisma-5.22-black?style=flat-square&logo=prisma)
![SQLite](https://img.shields.io/badge/SQLite-Database-blue?style=flat-square&logo=sqlite)

---

## ✨ Features

- **🔐 User Authentication**: JWT token authentication with bcrypt password hashing, session persistence, and protected routes.
- **📜 Playlist Management (CRUD)**: Create, view, edit, and delete custom music playlists with public/private visibility options and cover artwork.
- **🎵 Song Management (CRUD)**: Master track library management with title, artist, album, genre, duration, and audio stream links.
- **➕ Playlist Track Association**: Add tracks into custom playlists with track order positioning and single-click removal.
- **❤️ Liked Songs & Favorites**: One-tap favoriting system to save songs into a dedicated "Liked Songs" collection.
- **🔍 Real-Time Search & Filtering**: Instant song searching by title, artist, or album, alongside genre tag pills (`Synthwave`, `Lo-Fi`, `Rock`, `Jazz`, `Electronic`, `Acoustic`).
- **🎧 Interactive Bottom Audio Player**: Persistent Spotify-style audio player with HTML5 playback, seek timeline slider, volume range control, and play/pause controls.
- **🎨 Premium Dark UI**: Dark theme inspired by Spotify with glassmorphism cards, skeleton loading states, and smooth hover micro-animations.

---

## 🛠️ Tech Stack

### Frontend (`client/`)
- **React 19** (Vite build tool)
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **Lucide React** (Spotify UI icons)
- **React Router v7** (Client routing)
- **Axios** (HTTP client with JWT authorization interceptors)

### Backend (`server/`)
- **Node.js** & **Express.js**
- **Prisma ORM** v5
- **SQLite** (`server/dev.db`)
- **JSON Web Tokens (JWT)** (`jsonwebtoken`)
- **bcryptjs** (Password hashing)
- **CORS** & **Dotenv**

---

## 📁 Monorepo Folder Structure

```
MusicPlaylistManager/
├── server/
│   ├── prisma/
│   │   ├── schema.prisma         # Prisma data models (User, Playlist, Song, PlaylistSong, FavoriteSong)
│   │   └── seed.js               # Database seeder with demo user & audio tracks
│   ├── src/
│   │   ├── controllers/          # Request handlers (auth, playlist, song, favorite)
│   │   ├── middleware/           # Express JWT authentication middleware
│   │   ├── routes/               # Express API endpoints
│   │   ├── utils/                # Password hashing & JWT signing helpers
│   │   ├── lib/                  # PrismaClient singleton instance
│   │   └── index.js              # Express server entry point
│   ├── .env                      # Server environment variables
│   └── package.json
│
├── client/
│   ├── src/
│   │   ├── components/           # Sidebar, Navbar, AudioPlayer, PlaylistModal, SongModal, SkeletonLoader
│   │   ├── context/              # AuthContext & AudioPlayerContext
│   │   ├── pages/                # Login, Register, Dashboard, Library, Songs, Favorites, PlaylistDetail
│   │   ├── services/             # Axios API service
│   │   ├── styles/               # Index.css & Tailwind v4 @theme variables
│   │   ├── App.jsx               # Routes wrapper
│   │   └── main.jsx
│   ├── vite.config.js
│   └── package.json
│
├── package.json                  # Root orchestration package.json
└── README.md
```

---

## 🚀 Quick Start & Installation

### 1. Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher

### 2. Setup Environment Variables
The repository includes a configured `.env` file in `server/.env`:
```env
PORT=5000
JWT_SECRET=super_secret_spotify_playlist_jwt_key_2026
DATABASE_URL="file:./dev.db"
```

### 3. Install Dependencies & Seed Database
Run the following commands from the root project directory:

```bash
# 1. Install all dependencies across root, server, and client
npm run install:all

# 2. Push Prisma database schema to SQLite (dev.db)
npm run db:push

# 3. Seed initial sample audio tracks & demo user
npm run db:seed
```

### 4. Run Development Servers
Open two terminal windows:

**Terminal 1 (Backend API)**:
```bash
cd server
npm run dev
# Server running at http://localhost:5000
```

**Terminal 2 (Frontend Client)**:
```bash
cd client
npm run dev
# Client running at http://localhost:5173
```

---

## 🔑 Demo Login Credentials

You can log in immediately using the pre-seeded demo account:

- **Email**: `alex@example.com`
- **Password**: `password123`

*(Note: The Login screen includes a quick "⚡ Auto-fill Demo Credentials" button).*

---

## 📡 REST API Endpoint Documentation

### Authentication (`/api/auth`)
- `POST /api/auth/register` - Create a new user account
- `POST /api/auth/login` - Authenticate user & return JWT token
- `GET /api/auth/me` - Get authenticated user profile (Protected)

### Playlists (`/api/playlists`)
- `GET /api/playlists` - List user & public playlists (Protected)
- `GET /api/playlists/:id` - Get playlist details with ordered tracks (Protected)
- `POST /api/playlists` - Create a new playlist (Protected)
- `PUT /api/playlists/:id` - Update playlist metadata (Protected, Owner only)
- `DELETE /api/playlists/:id` - Delete playlist (Protected, Owner only)

### Songs & Track Association (`/api/songs` & `/api/playlists`)
- `GET /api/songs?search=&genre=` - List/search library songs (Protected)
- `POST /api/songs` - Add new song track to library (Protected)
- `PUT /api/songs/:id` - Edit song details (Protected)
- `DELETE /api/songs/:id` - Delete song from library (Protected)
- `POST /api/playlists/:playlistId/songs` - Add song to playlist (Protected, Owner only)
- `DELETE /api/playlists/:playlistId/songs/:songId` - Remove song from playlist (Protected, Owner only)

### Liked Songs / Favorites (`/api/favorites`)
- `GET /api/favorites` - Get user's liked songs (Protected)
- `POST /api/favorites/:songId` - Favorite a song (Protected)
- `DELETE /api/favorites/:songId` - Unfavorite a song (Protected)

---

## 📄 License
This project is open-source under the ISC License.
