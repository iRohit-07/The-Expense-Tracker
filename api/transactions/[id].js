import jwt from 'jsonwebtoken';
import { initializeDatabase, dbRun, dbGet } from '../../../server/database.js';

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
  res.setHeader('Access-Control-Allow-Methods', 'PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const user = authenticate(req, res);
  if (!user) return;

  await initializeDatabase();

  const { id } = req.query;

  // PUT /api/transactions/[id]
  if (req.method === 'PUT') {
    const { type, category, description, amount, date, status } = req.body;
    if (!type || !category || amount === undefined || !date) {
      return res.status(400).json({ error: 'Missing required transaction fields' });
    }
    try {
      const existing = await dbGet('SELECT * FROM transactions WHERE id = $1', [id]);
      if (!existing) return res.status(404).json({ error: 'Transaction not found' });

      await dbRun(
        `UPDATE transactions SET type = $1, category = $2, description = $3, amount = $4, date = $5, status = $6 WHERE id = $7`,
        [type, category, description || '', parseFloat(amount), date, status || 'Completed', id]
      );
      const updatedTx = await dbGet('SELECT * FROM transactions WHERE id = $1', [id]);
      return res.json(updatedTx);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Failed to update transaction' });
    }
  }

  // DELETE /api/transactions/[id]
  if (req.method === 'DELETE') {
    try {
      const existing = await dbGet('SELECT * FROM transactions WHERE id = $1', [id]);
      if (!existing) return res.status(404).json({ error: 'Transaction not found' });

      await dbRun('DELETE FROM transactions WHERE id = $1', [id]);
      return res.json({ success: true, message: 'Transaction deleted successfully' });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Failed to delete transaction' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
