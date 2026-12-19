import 'dotenv/config.js';
import db from './db.config.js';

const YOUR_USER_ID = 4; // robelgtsadik14@gmail.com

async function fix() {
  // 1. Assign orphan sessions (user_id = NULL) to your account
  const [r1] = await db.query(
    'UPDATE sessions SET user_id = ? WHERE user_id IS NULL',
    [YOUR_USER_ID]
  );
  console.log('Orphan sessions assigned to you:', r1.affectedRows);

  // 2. Delete empty "New chat" sessions that have no messages
  const [r2] = await db.query(`
    DELETE FROM sessions 
    WHERE title = 'New chat' 
      AND id NOT IN (
        SELECT DISTINCT session_id FROM conversations WHERE session_id IS NOT NULL
      )
  `);
  console.log('Empty "New chat" sessions deleted:', r2.affectedRows);

  // 3. Show what you have now
  const [rows] = await db.query(
    'SELECT id, title FROM sessions WHERE user_id = ? ORDER BY updated_at DESC',
    [YOUR_USER_ID]
  );
  console.log(`\nYour sessions now (${rows.length} total):`);
  rows.forEach(r => console.log(` - [${r.id}] ${r.title}`));

  process.exit(0);
}

fix().catch(err => { console.error(err); process.exit(1); });
