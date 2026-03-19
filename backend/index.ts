import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { initializeDatabase } from './setup.js';
import authRoutes from './routes/auth.js';
import songRoutes from './routes/songs.js';
import playlistRoutes from './routes/playlists.js';
import artistRoutes from './routes/artists.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, './.env') });

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(helmet());
app.use(compression());
// Use CORS - in production, replace with your actual frontend URL
const allowedOrigin = process.env.FRONTEND_URL || 'http://localhost:5173';
console.log(`CORS: Allowing requests from ${allowedOrigin}`);

app.use(cors({
  origin: allowedOrigin,
  credentials: true
}));

app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/songs', songRoutes);
app.use('/api/playlists', playlistRoutes);
app.use('/api/artists', artistRoutes); // Added artist routes

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Basic test route
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Express backend is running' });
});

// Initialize DB and start server
async function startServer() {
  try {
    // Attempt real DB, otherwise it will fail to mock in db.ts
    await initializeDatabase();
    console.log('Database schema initialized.');
  } catch (err) {
    console.error('Failed to initialize database, using mock mode:', err);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
