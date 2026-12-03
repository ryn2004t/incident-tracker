const { Pool } = require("pg");

const pool = new Pool({
  host: process.env.DB_HOST || "localhost",
  port: process.env.DB_PORT || 5432,
  user: process.env.DB_USER || "admin",
  password: process.env.DB_PASSWORD || "secret123",
  database: process.env.DB_NAME || "incidents",
});

async function init() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS incidents (
      id SERIAL PRIMARY KEY,
      title VARCHAR(150) NOT NULL,
      description TEXT,
      severity VARCHAR(10) NOT NULL DEFAULT 'medium',
      status VARCHAR(15) NOT NULL DEFAULT 'open',
      created_at TIMESTAMP DEFAULT NOW()
    )
  `);
}

module.exports = { pool, init };
