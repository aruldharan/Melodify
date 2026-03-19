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

// Follow/Unfollow artist
router.post('/:id/follow', authenticate, async (req: any, res: express.Response) => {
  const artistId = req.params.id;
  const userId = req.user.id;

  try {
    const check = await query('SELECT * FROM followed_artists WHERE user_id = $1 AND artist_id = $2', [userId, artistId]);
    if (check.rows.length > 0) {
      // Unfollow
      await query('DELETE FROM followed_artists WHERE user_id = $1 AND artist_id = $2', [userId, artistId]);
      return res.json({ followed: false });
    } else {
      // Follow
      await query('INSERT INTO followed_artists (user_id, artist_id) VALUES ($1, $2)', [userId, artistId]);
      return res.json({ followed: true });
    }
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get followed artists IDs
router.get('/followed-ids', authenticate, async (req: any, res: express.Response) => {
  try {
    const result = await query('SELECT artist_id FROM followed_artists WHERE user_id = $1', [req.user.id]);
    res.json(result.rows.map((r: any) => r.artist_id));
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
});

export default router;
