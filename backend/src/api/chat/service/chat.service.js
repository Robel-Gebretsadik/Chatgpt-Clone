
import db from "../../../../db/db.config.js";
import { GoogleGenAI } from "@google/genai";

// Get the Gemini model name from environment variables
const GEMNI_MODEL = process.env.GEMNI_MODEL;

// Create an authenticated Gemini client using our API key
const GemniClient = new GoogleGenAI({ apiKey: process.env.GEMNI_API_KEY });

// Generate an AI response using previous conversation history and the new question
const generateassistantResponse = async ({ historyRows, question }) => {

  // Convert database messages into the format Gemini expects
  const formatedhistory = historyRows.map((row) => ({
    role: row.role === "assistant" ? "model" : "user",
    parts: [{ text: row.content }],
  }));

  // Create a Gemini chat session with the selected model and previous messages
  const chat = GemniClient.chats.create({
    model: GEMNI_MODEL,
    history: formatedhistory,
    config: {
      maxOutputTokens: 300,
    },
  });

  // Send the new question to Gemini and wait for its response
  const response = await chat.sendMessage({ message: question });

  // Return Gemini's answer and the number of generated tokens
  return {
    text: response.text,
    tokens: response.usageMetadata?.candidatesTokenCount || 0,
  };

};

// Retrieve the last 6 messages to provide context for Gemini
// If a sessionId is provided, scoped to that session; otherwise global (legacy).
async function historyRow(sessionId) {
  let rows;
  if (sessionId) {
    [rows] = await db.query(
      "SELECT id, role, content FROM conversations WHERE session_id = ? ORDER BY id DESC LIMIT 6",
      [sessionId]
    );
  } else {
    [rows] = await db.query(
      "SELECT id, role, content FROM conversations ORDER BY id DESC LIMIT 6"
    );
  }

  // Reverse the messages to arrange them from oldest to newest
  return rows.reverse();
}

// Retrieve the last 50 messages for the frontend (oldest to newest)
export async function getLatestConversations() {
  const [rows] = await db.query(
    "SELECT id, role, content, created_at FROM conversations ORDER BY id DESC LIMIT 50"
  );

  // Reverse the messages to display them in chronological order
  return rows.reverse();
}

// Handle the complete process of receiving, saving, and answering a question.
// sessionId is optional; userId is used to auto-create a session if none is provided.
export async function createConversationService(question, sessionId, userId) {

  // Reject empty questions or messages containing only whitespace
  if (!question || !question.trim()) {
    const error = new Error("Please enter a question");
    error.status = 400;
    throw error;
  }

  // Remove unnecessary spaces from the user's question
  const cleanQuestion = question.trim();

  // Auto-create a session if none was provided (and we have a userId)
  let activeSessionId = sessionId || null;
  if (!activeSessionId && userId) {
    const [result] = await db.query(
      "INSERT INTO sessions (title, user_id) VALUES (?, ?)",
      ["New chat", userId]
    );
    activeSessionId = result.insertId;
  }

  // 1. Retrieve previous messages for Gemini before saving the new question
  const history = await historyRow(activeSessionId);

  // 2. Save the user's question in the database
  const [userInsert] = await db.query(
    "INSERT INTO conversations (role, content, session_id) VALUES (?, ?, ?)",
    ["user", cleanQuestion, activeSessionId]
  );

  // 3. Send the previous history and new question to Gemini
  const assistantResponse = await generateassistantResponse({
    historyRows: history,
    question: cleanQuestion,
  });

  // 4. Save Gemini's answer and token count in the database
  const [assistantInsert] = await db.query(
    "INSERT INTO conversations (role, content, token_count, session_id) VALUES (?, ?, ?, ?)",
    ["assistant", assistantResponse.text, assistantResponse.tokens, activeSessionId]
  );

  // 5. Update the session title from the first user message if still "New chat"
  if (activeSessionId) {
    await db.query(
      `UPDATE sessions
       SET title = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ? AND title = 'New chat'`,
      [cleanQuestion.slice(0, 60), activeSessionId]
    );
    // Always bump updated_at so sidebar ordering stays current
    await db.query(
      "UPDATE sessions SET updated_at = CURRENT_TIMESTAMP WHERE id = ?",
      [activeSessionId]
    );
  }

  // 6. Return both messages, the active sessionId, and their database IDs
  return {
    sessionId: activeSessionId,
    userConversation: {
      id: userInsert.insertId,
      role: "user",
      content: cleanQuestion,
    },
    assistantConversation: {
      id: assistantInsert.insertId,
      role: "assistant",
      content: assistantResponse.text,
      tokens: assistantResponse.tokens,
    },
  };
}
