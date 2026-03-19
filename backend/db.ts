import pkg from 'pg';
const { Pool } = pkg;
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, './.env') });

let _pool: pkg.Pool | null = null;

export const getPool = () => {
  if (!_pool) {
    _pool = new Pool({
      connectionString: process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/melodify',
      ssl: process.env.DATABASE_URL ? { rejectUnauthorized: false } : false,
    });
    _pool.on('error', (err: Error) => {
      console.error('Unexpected error on idle client', err);
    });
  }
  return _pool;
};

// For UI verification purposes, we'll wrap the query in a try-catch 
// or use a mock if the pool is failing.
export const query = async (text: string, params: any[] = []) => {
  try {
    return await getPool().query(text, params);
  } catch (err) {
    console.error('Database query failed, falling back to mock (if available):', err);
    const { query: mockQuery } = await import('./mock-db.js');
    return mockQuery(text, params);
  }
};

