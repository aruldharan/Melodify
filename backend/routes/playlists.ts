import express from 'express';
import { query } from '../db.js';
import jwt from 'jsonwebtoken';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'melodify_secret_key';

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

// Get all my playlists
router.get('/', authenticate, async (req: any, res: express.Response) => {
  try {
    const result = await query('SELECT * FROM playlists WHERE user_id = $1 ORDER BY created_at DESC', [req.user.id]);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Create a playlist
router.post('/', authenticate, async (req: any, res: express.Response) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ message: 'Name is required' });

  try {
    const result = await query(
      'INSERT INTO playlists (name, user_id) VALUES ($1, $2) RETURNING *',
      [name, req.user.id]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get playlist songs
router.get('/:id/songs', authenticate, async (req: any, res: express.Response) => {
  try {
    const result = await query(
      `SELECT s.* FROM songs s 
       JOIN playlist_songs ps ON s.id = ps.song_id 
       WHERE ps.playlist_id = $1 ORDER BY ps.created_at ASC`,
      [req.params.id]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Add song to playlist
router.post('/:id/songs', authenticate, async (req: any, res: express.Response) => {
  const { songId } = req.body;
  if (!songId) return res.status(400).json({ message: 'Song ID is required' });

  try {
    await query(
      'INSERT INTO playlist_songs (playlist_id, song_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [req.params.id, songId]
    );
    res.status(201).json({ message: 'Song added to playlist' });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Remove song from playlist
router.delete('/:id/songs/:songId', authenticate, async (req: any, res: express.Response) => {
  try {
    await query(
      'DELETE FROM playlist_songs WHERE playlist_id = $1 AND song_id = $2',
      [req.params.id, req.params.songId]
    );
    res.json({ message: 'Song removed from playlist' });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Rename playlist
router.patch('/:id', authenticate, async (req: any, res: express.Response) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ message: 'Name is required' });

  try {
    const result = await query(
      'UPDATE playlists SET name = $1 WHERE id = $2 AND user_id = $3 RETURNING *',
      [name, req.params.id, req.user.id]
    );
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Delete playlist
router.delete('/:id', authenticate, async (req: any, res: express.Response) => {
  try {
    await query('DELETE FROM playlists WHERE id = $1 AND user_id = $2', [req.params.id, req.user.id]);
    res.json({ message: 'Playlist deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
});

export default router;
