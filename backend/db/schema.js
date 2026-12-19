-- ============================================================
-- GPT Clone — Full Database Schema
-- Copy and paste ALL of this into your new server's MySQL database
-- ============================================================


-- 1. Users (authentication)
CREATE TABLE users (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);


-- 2. Sessions (each chat thread belongs to a user)
CREATE TABLE sessions (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title      VARCHAR(255) NOT NULL DEFAULT 'New chat',
  user_id    INT UNSIGNED NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_user_id (user_id)
);


-- 3. Conversations (every message belongs to a session)
CREATE TABLE conversations (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  role        ENUM('user', 'assistant') NOT NULL,
  content     TEXT NOT NULL,
  token_count INT UNSIGNED NOT NULL DEFAULT 0,
  session_id  INT UNSIGNED NULL,
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_session_id (session_id)
);
