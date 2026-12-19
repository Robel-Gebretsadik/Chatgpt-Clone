import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import db from "../../../db/db.config.js";

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";

function signToken(userId) {
  return jwt.sign({ id: userId }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

export async function registerService({ name, email, password }) {
  if (!name?.trim() || !email?.trim() || !password?.trim()) {
    const err = new Error("Name, email and password are required");
    err.status = 400;
    throw err;
  }

  // Check for existing user
  const [existing] = await db.query(
    "SELECT id FROM users WHERE email = ?",
    [email.toLowerCase().trim()]
  );
  if (existing.length > 0) {
    const err = new Error("An account with that email already exists");
    err.status = 409;
    throw err;
  }

  const hash = await bcrypt.hash(password, 12);

  const [result] = await db.query(
    "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
    [name.trim(), email.toLowerCase().trim(), hash]
  );

  const token = signToken(result.insertId);
  return {
    token,
    user: { id: result.insertId, name: name.trim(), email: email.toLowerCase().trim() },
  };
}

export async function loginService({ email, password }) {
  if (!email?.trim() || !password?.trim()) {
    const err = new Error("Email and password are required");
    err.status = 400;
    throw err;
  }

  const [rows] = await db.query(
    "SELECT id, name, email, password_hash FROM users WHERE email = ?",
    [email.toLowerCase().trim()]
  );

  if (rows.length === 0) {
    const err = new Error("Invalid email or password");
    err.status = 401;
    throw err;
  }

  const user = rows[0];
  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) {
    const err = new Error("Invalid email or password");
    err.status = 401;
    throw err;
  }

  const token = signToken(user.id);
  return {
    token,
    user: { id: user.id, name: user.name, email: user.email },
  };
}

export async function getMeService(userId) {
  const [rows] = await db.query(
    "SELECT id, name, email, created_at FROM users WHERE id = ?",
    [userId]
  );
  if (rows.length === 0) {
    const err = new Error("User not found");
    err.status = 404;
    throw err;
  }
  return rows[0];
}
