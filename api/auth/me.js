import jwt from 'jsonwebtoken';
import { initializeDatabase, dbGet } from '../../server/database.js';

const JWT_SECRET = process.env.JWT_SECRET || 'expenses_tracker_secret_key_2026';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(200).end();

  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Access token required' });

  try {
    const userPayload = jwt.verify(token, JWT_SECRET);
    await initializeDatabase();
    const user = await dbGet(
      'SELECT id, name, email, initials, created_at FROM users WHERE id = $1',
      [userPayload.id]
    );
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(403).json({ error: 'Invalid or expired token' });
  }
}
