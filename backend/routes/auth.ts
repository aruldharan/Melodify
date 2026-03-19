import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { query } from '../db.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'melodify_secret_key';

// Sign Up
router.post('/signup', async (req: express.Request, res: express.Response) => {
  const { email, password, full_name } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await query(
      'INSERT INTO users (email, password_hash, full_name) VALUES ($1, $2, $3) RETURNING id, email, full_name',
      [email, hashedPassword, full_name]
    );

    const user = result.rows[0];
    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({
      session: {
        access_token: token,
        user: user
      },
      profile: user
    });
  } catch (error: any) {
    if (error.code === '23505') {
      return res.status(400).json({ message: 'User already exists' });
    }
    console.error('Signup error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Sign In
router.post('/signin', async (req: express.Request, res: express.Response) => {
  const { email, password } = req.body;
  try {
    const result = await query('SELECT * FROM users WHERE email = $1', [email]);
    if (result.rows.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const user = result.rows[0];
    const isMatched = await bcrypt.compare(password, user.password_hash);
    if (!isMatched) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      session: {
        access_token: token,
        user: { id: user.id, email: user.email, full_name: user.full_name }
      },
      profile: { 
        id: user.id, 
        email: user.email, 
        full_name: user.full_name, 
        avatar_url: user.avatar_url,
        bio: user.bio,
        favorite_genre: user.favorite_genre
      }
    });
  } catch (error) {
    console.error('Signin error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get Profile
router.get('/profile', async (req: express.Request, res: express.Response) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ message: 'No token provided' });

  const token = authHeader.split(' ')[1];
  try {
    const decoded: any = jwt.verify(token, JWT_SECRET);
    const result = await query('SELECT id, email, full_name, avatar_url, bio, favorite_genre FROM users WHERE id = $1', [decoded.id]);
    if (result.rows.length === 0) return res.status(404).json({ message: 'User not found' });

    res.json(result.rows[0]);
  } catch (error) {
    res.status(401).json({ message: 'Invalid token' });
  }
});

// Update Profile
router.put('/profile', async (req: express.Request, res: express.Response) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ message: 'No token provided' });

  const token = authHeader.split(' ')[1];
  try {
    const decoded: any = jwt.verify(token, JWT_SECRET);
    const { display_name, bio, favorite_genre } = req.body;
    
    await query(
      'UPDATE users SET full_name = $1, bio = $2, favorite_genre = $3 WHERE id = $4',
      [display_name, bio, favorite_genre, decoded.id]
    );
    
    res.json({ message: 'Profile updated' });
  } catch (error) {
    res.status(401).json({ message: 'Invalid token' });
  }
});

export default router;
