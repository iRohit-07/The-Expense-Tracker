import jwt from 'jsonwebtoken';
import { initializeDatabase, dbAll, dbRun } from '../../server/database.js';

const JWT_SECRET = process.env.JWT_SECRET || 'expenses_tracker_secret_key_2026';

function authenticate(req, res) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) { res.status(401).json({ error: 'Access token required' }); return null; }
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    res.status(403).json({ error: 'Invalid or expired token' });
    return null;
  }
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const user = authenticate(req, res);
  if (!user) return;

  await initializeDatabase();

  // GET /api/settings
  if (req.method === 'GET') {
    try {
      const rows = await dbAll('SELECT * FROM settings', []);
      const settings = {};
      rows.forEach(row => { settings[row.key] = row.value; });
      return res.json(settings);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Failed to retrieve settings' });
    }
  }

  // POST /api/settings
  if (req.method === 'POST') {
    const { key, value } = req.body;
    if (!key || value === undefined) {
      return res.status(400).json({ error: 'Missing setting key or value' });
    }
    try {
      await dbRun(
        `INSERT INTO settings (key, value) VALUES ($1, $2) ON CONFLICT(key) DO UPDATE SET value = EXCLUDED.value`,
        [key, value.toString()]
      );
      return res.json({ success: true, key, value });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Failed to update setting' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
