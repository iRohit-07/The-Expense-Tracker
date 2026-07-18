import jwt from 'jsonwebtoken';
import { initializeDatabase, dbAll, dbRun, dbGet } from '../../server/database.js';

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
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const user = authenticate(req, res);
  if (!user) return;

  await initializeDatabase();

  // GET /api/transactions
  if (req.method === 'GET') {
    try {
      const transactions = await dbAll(
        `SELECT * FROM transactions WHERE user_id = $1 OR user_id = 'default' ORDER BY date DESC, id DESC`,
        [user.id]
      );
      return res.json(transactions);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Failed to retrieve transactions' });
    }
  }

  // POST /api/transactions
  if (req.method === 'POST') {
    const { type, category, description, amount, date, status } = req.body;
    if (!type || !category || amount === undefined || !date) {
      return res.status(400).json({ error: 'Missing required transaction fields' });
    }
    const id = Date.now().toString();
    try {
      await dbRun(
        `INSERT INTO transactions (id, user_id, type, category, description, amount, date, status) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [id, user.id, type, category, description || '', parseFloat(amount), date, status || 'Completed']
      );
      const newTx = await dbGet('SELECT * FROM transactions WHERE id = $1', [id]);
      return res.status(201).json(newTx);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Failed to create transaction' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
