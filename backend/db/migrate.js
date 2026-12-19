/**
 * Migration: add sessions table and session_id column to conversations.
 * Run once: node db/migrate.js
 */
import 'dotenv/config.js';
import db from "./db.config.js";

async function migrate() {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    // 1. Create sessions table
    await conn.query(`
      CREATE TABLE IF NOT EXISTS sessions (
        id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        title      VARCHAR(255) NOT NULL DEFAULT 'New chat',
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    console.log("✅  sessions table ready");

    // 2. Add session_id to conversations (safe to run more than once)
    const [cols] = await conn.query(`
      SELECT COLUMN_NAME
      FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE()
        AND TABLE_NAME   = 'conversations'
        AND COLUMN_NAME  = 'session_id'
    `);

    if (cols.length === 0) {
      await conn.query(`
        ALTER TABLE conversations
          ADD COLUMN session_id INT UNSIGNED NULL,
          ADD INDEX idx_session_id (session_id)
      `);
      console.log("✅  session_id column added to conversations");
    } else {
      console.log("ℹ️   session_id column already exists – skipping");
    }

    await conn.commit();
    console.log("Migration complete.");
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
