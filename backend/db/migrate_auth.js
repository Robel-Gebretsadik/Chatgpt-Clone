/**
 * Migration: add users table and user_id column to sessions.
 * Run once: node db/migrate_auth.js
 */
import 'dotenv/config.js';
import db from "./db.config.js";

async function migrate() {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    // 1. Create users table
    await conn.query(`
      CREATE TABLE IF NOT EXISTS users (
        id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        name          VARCHAR(100) NOT NULL,
        email         VARCHAR(255) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log("✅  users table ready");

    // 2. Add user_id to sessions (safe to run more than once)
    const [cols] = await conn.query(`
      SELECT COLUMN_NAME
      FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE()
        AND TABLE_NAME   = 'sessions'
        AND COLUMN_NAME  = 'user_id'
    `);

    if (cols.length === 0) {
      await conn.query(`
        ALTER TABLE sessions
          ADD COLUMN user_id INT UNSIGNED NULL,
          ADD INDEX idx_user_id (user_id)
      `);
      console.log("✅  user_id column added to sessions");
    } else {
      console.log("ℹ️   user_id column already exists – skipping");
    }

    await conn.commit();
    console.log("Auth migration complete.");
  } catch (err) {
    await conn.rollback();
    console.error("Migration failed:", err.message);
    process.exit(1);
  } finally {
    conn.release();
    process.exit(0);
  }
}

migrate();
