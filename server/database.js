import pkg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pkg;

let pool;

function getPool() {
  if (!pool) {
    if (!process.env.POSTGRES_URL) {
      throw new Error('POSTGRES_URL environment variable is not set. Please add it to your Vercel project settings.');
    }
    pool = new Pool({
      connectionString: process.env.POSTGRES_URL,
      ssl: { rejectUnauthorized: false }, // Required for Neon
    });
  }
  return pool;
}

export async function initDb() {
  const p = getPool();
  await p.query('SELECT 1'); // test connection
  return p;
}

export async function dbRun(sql, params = []) {
  const p = getPool();
  await p.query(sql, params);
}

export async function dbAll(sql, params = []) {
  const p = getPool();
  const res = await p.query(sql, params);
  return res.rows;
}

export async function dbGet(sql, params = []) {
  const p = getPool();
  const res = await p.query(sql, params);
  return res.rows[0] || null;
}

let initialized = false;

export async function initializeDatabase() {
  if (initialized) return;

  // Users table
  await dbRun(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      initials TEXT NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `);

  // Transactions table
  await dbRun(`
    CREATE TABLE IF NOT EXISTS transactions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL DEFAULT 'default',
      type TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT,
      amount REAL NOT NULL,
      date TEXT NOT NULL,
      status TEXT DEFAULT 'Completed'
    )
  `);

  // Settings table
  await dbRun(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    )
  `);

  // Seed default settings
  await dbRun(`
    INSERT INTO settings (key, value) VALUES ('budget_goal', '2000')
    ON CONFLICT (key) DO NOTHING
  `);
  await dbRun(`
    INSERT INTO settings (key, value) VALUES ('dark_mode', 'false')
    ON CONFLICT (key) DO NOTHING
  `);

  // Seed default transactions if table is empty
  const countRow = await dbGet('SELECT COUNT(*) as count FROM transactions');
  if (countRow && parseInt(countRow.count) === 0) {
    const initialTransactions = [
      { id: '1', user_id: 'default', type: 'income', category: 'Salary', description: 'Monthly Tech Salary', amount: 5000, date: '2026-06-01', status: 'Completed' },
      { id: '2', user_id: 'default', type: 'expense', category: 'Food', description: 'Groceries Swiggy', amount: 150, date: '2026-06-03', status: 'Completed' },
      { id: '3', user_id: 'default', type: 'expense', category: 'Bills', description: 'Electricity Bill', amount: 200, date: '2026-06-04', status: 'Completed' },
      { id: '4', user_id: 'default', type: 'expense', category: 'Entertainment', description: 'Netflix Subscription', amount: 15, date: '2026-06-05', status: 'Completed' },
      { id: '5', user_id: 'default', type: 'income', category: 'Freelance', description: 'Frontend Consulting', amount: 1200, date: '2026-06-08', status: 'Completed' },
    ];
    for (const tx of initialTransactions) {
      await dbRun(
        `INSERT INTO transactions (id, user_id, type, category, description, amount, date, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8) ON CONFLICT (id) DO NOTHING`,
        [tx.id, tx.user_id, tx.type, tx.category, tx.description, tx.amount, tx.date, tx.status]
      );
    }
  }

  initialized = true;
  console.log('✅ Database initialized successfully (PostgreSQL/Neon)');
}
