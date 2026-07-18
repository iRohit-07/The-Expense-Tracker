import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { initializeDatabase, dbGet, dbRun } from '../../server/database.js';

const JWT_SECRET = process.env.JWT_SECRET || 'expenses_tracker_secret_key_2026';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(200).end();

  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  await initializeDatabase();

  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email and password are required' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters' });
  }

  try {
    const existing = await dbGet('SELECT id FROM users WHERE email = $1', [email.toLowerCase()]);
    if (existing) return res.status(409).json({ error: 'An account with this email already exists' });

    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);
    const id = Date.now().toString();

    const initials = name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map(word => word[0].toUpperCase())
      .join('');

    await dbRun(
      `INSERT INTO users (id, name, email, password_hash, initials) VALUES ($1, $2, $3, $4, $5)`,
      [id, name.trim(), email.toLowerCase(), password_hash, initials]
    );

    const token = jwt.sign(
      { id, name: name.trim(), email: email.toLowerCase(), initials },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({ token, user: { id, name: name.trim(), email: email.toLowerCase(), initials } });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Registration failed' });
  }
}
