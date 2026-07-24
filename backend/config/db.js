const { Pool } = require('pg');

// Supabase (and most managed Postgres providers) require SSL on external
// connections and present a certificate not in Node's default trust
// store; rejectUnauthorized: false accepts it without pinning the CA.
// Local Docker Postgres has no SSL listener at all, so this must stay
// opt-in via DB_SSL rather than always-on.
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  user: process.env.DB_USER || 'matcha_user',
  password: process.env.DB_PASSWORD || 'matcha_password',
  database: process.env.DB_NAME || 'matcha_db',
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false
});

// Test connection
pool.query('SELECT NOW()', (err, res) => {
  if (err) {
    console.error('Database connection failed:', err.message);
  } else {
    console.log('Database connected successfully');
  }
});

// Query helper function
const query = (text, params) => pool.query(text, params);

module.exports = { pool, query };
