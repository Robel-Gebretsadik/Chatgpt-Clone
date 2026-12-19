import db from "../../../db/db.config.js";

/** Create a new chat session for a specific user. */
export async function createSessionService(userId) {
  const [result] = await db.query(
    "INSERT INTO sessions (title, user_id) VALUES (?, ?)",
    ["New chat", userId]
  );
  return { id: result.insertId, title: "New chat" };
}

/** Return all sessions for a user ordered newest-first. */
export async function listSessionsService(userId) {
  const [rows] = await db.query(
    "SELECT id, title, created_at, updated_at FROM sessions WHERE user_id = ? ORDER BY updated_at DESC",
    [userId]
  );
  return rows;
}

/** Return all messages for a session, verifying ownership. */
export async function getSessionMessagesService(sessionId, userId) {
  // Verify this session belongs to the requesting user
  const [session] = await db.query(
    "SELECT id FROM sessions WHERE id = ? AND user_id = ?",
    [sessionId, userId]
  );
  if (session.length === 0) {
    const err = new Error("Session not found");
    err.status = 404;
    throw err;
  }

  const [rows] = await db.query(
    `SELECT id, role, content, created_at
     FROM conversations
     WHERE session_id = ?
     ORDER BY id ASC`,
    [sessionId]
  );
  return rows;
}

/** Rename a session (ownership-checked). */
export async function updateSessionTitleService(sessionId, userId, title) {
  const [result] = await db.query(
    "UPDATE sessions SET title = ? WHERE id = ? AND user_id = ?",
    [title, sessionId, userId]
  );
  if (result.affectedRows === 0) {
    const err = new Error("Session not found");
    err.status = 404;
    throw err;
  }
  return { id: sessionId, title };
}

/** Delete a session and all its messages (ownership-checked). */
export async function deleteSessionService(sessionId, userId) {
  const [check] = await db.query(
    "SELECT id FROM sessions WHERE id = ? AND user_id = ?",
    [sessionId, userId]
  );
  if (check.length === 0) {
    const err = new Error("Session not found");
    err.status = 404;
    throw err;
  }
  await db.query("DELETE FROM conversations WHERE session_id = ?", [sessionId]);
  await db.query("DELETE FROM sessions WHERE id = ?", [sessionId]);
}
