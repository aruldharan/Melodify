import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { query } from '../db.js';
import jwt from 'jsonwebtoken';
import { v2 as cloudinary } from 'cloudinary';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import dotenv from 'dotenv';

dotenv.config();

// Cloudinary Configuration
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'melodify_secret_key';

// Setup Cloudinary storage for both audio and images
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: async (req, file) => {
    const isAudio = file.mimetype.startsWith('audio');
    return {
      folder: isAudio ? 'melodify/audio' : 'melodify/covers',
      resource_type: isAudio ? 'video' : 'image', // Audio files need 'video' resource_type in Cloudinary
      allowed_formats: isAudio ? ['mp3', 'wav', 'ogg'] : ['jpg', 'png', 'webp', 'jpeg'],
      public_id: `${Date.now()}-${file.originalname.split('.')[0]}`
    };
  },
});

const upload = multer({ storage });

// Middleware to authenticate
const authenticate = (req: any, res: express.Response, next: express.NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ message: 'Unauthorized' });

  const token = authHeader.split(' ')[1];
  try {
    const decoded: any = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Invalid token' });
  }
};

// Upload a song
router.post('/upload', authenticate, upload.fields([
  { name: 'audio', maxCount: 1 },
  { name: 'cover', maxCount: 1 }
]), async (req: any, res: express.Response) => {
  const { title, artist, album, genre, duration } = req.body;
  const files = req.files as { [fieldname: string]: Express.Multer.File[] };

  if (!files.audio) {
    return res.status(400).json({ message: 'Audio file is required' });
  }

  // Cloudinary returns URLs in the .path or .secure_url property of the file object
  const audioPath = files.audio[0].path;
  const coverPath = files.cover ? files.cover[0].path : null;

  try {
    const result = await query(
      'INSERT INTO songs (title, artist, album, genre, file_path, cover_image_path, user_id, duration) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *',
      [title, artist, album, genre, audioPath, coverPath, req.user.id, duration || 0]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Upload Error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Search songs
router.get('/search', async (req: express.Request, res: express.Response) => {
  const { q } = req.query;
  if (!q) return res.json([]);

  try {
    const result = await query(
      'SELECT * FROM songs WHERE title ILIKE $1 OR artist ILIKE $1 OR album ILIKE $1 OR genre ILIKE $1 ORDER BY created_at DESC',
      [`%${q}%`]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get unique genres and their counts
router.get('/genres', async (req: express.Request, res: express.Response) => {
  try {
    const result = await query(
      'SELECT genre, COUNT(*) as count FROM songs WHERE genre IS NOT NULL GROUP BY genre'
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get all songs
router.get('/', async (req: express.Request, res: express.Response) => {
  try {
    const result = await query('SELECT * FROM songs ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get my songs
router.get('/my', authenticate, async (req: any, res: express.Response) => {
  try {
    const result = await query('SELECT * FROM songs WHERE user_id = $1 ORDER BY created_at DESC', [req.user.id]);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Like/Unlike a song
router.post('/:id/like', authenticate, async (req: any, res: express.Response) => {
  const songId = req.params.id;
  const userId = req.user.id;

  try {
    // Check if already liked
    const check = await query('SELECT * FROM liked_songs WHERE user_id = $1 AND song_id = $2', [userId, songId]);
    if (check.rows.length > 0) {
      // Unlike
      await query('DELETE FROM liked_songs WHERE user_id = $1 AND song_id = $2', [userId, songId]);
      return res.json({ liked: false });
    } else {
      // Like
      await query('INSERT INTO liked_songs (user_id, song_id) VALUES ($1, $2)', [userId, songId]);
      return res.json({ liked: true });
    }
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get liked songs IDs
router.get('/liked-ids', authenticate, async (req: any, res: express.Response) => {
  try {
    const result = await query('SELECT song_id FROM liked_songs WHERE user_id = $1', [req.user.id]);
    res.json(result.rows.map((r: any) => r.song_id));
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get full liked songs
router.get('/liked', authenticate, async (req: any, res: express.Response) => {
  try {
    const result = await query(
      `SELECT s.* FROM songs s 
       JOIN liked_songs l ON s.id = l.song_id 
       WHERE l.user_id = $1 
       ORDER BY l.created_at DESC`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Record playback history
router.post('/:id/history', authenticate, async (req: any, res: express.Response) => {
  try {
    await query(
      'INSERT INTO playback_history (user_id, song_id) VALUES ($1, $2)',
      [req.user.id, req.params.id]
    );
    res.status(201).json({ message: 'History recorded' });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get recently played songs
router.get('/recent', authenticate, async (req: any, res: express.Response) => {
  try {
    const result = await query(
      `SELECT s.* FROM songs s 
       JOIN (
         SELECT song_id, MAX(played_at) as last_played 
         FROM playback_history 
         WHERE user_id = $1 
         GROUP BY song_id
       ) h ON s.id = h.song_id 
       ORDER BY h.last_played DESC LIMIT 50`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get listening stats
router.get('/stats', authenticate, async (req: any, res: express.Response) => {
  try {
    const result = await query(
      `SELECT count(*) as total_plays FROM playback_history WHERE user_id = $1`,
      [req.user.id]
    );
    // Simple mock stats for now based on play count
    const totalPlays = parseInt(result.rows[0].total_plays);
    res.json({
      total_plays: totalPlays,
      total_minutes: Math.round(totalPlays * 3.5), // Average song length
      top_genres: ['Electronic', 'Pop', 'Indie Rock'], // Mock for now
      activity_data: [12, 19, 3, 5, 2, 3, 7] // Mock weekly data
    });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
});

export default router;
