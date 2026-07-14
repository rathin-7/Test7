import { processMessage } from '../services/langgraph/agent.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { db } from '../models/db.js';

export const sendMessage = asyncHandler(async (req, res) => {
  const { message, sessionId, history = [] } = req.body;

  if (!message || !message.trim()) {
    return res.status(400).json({ success: false, message: 'Message is required' });
  }

  const result = await processMessage(message, history);

  if (sessionId) {
    await db.query(
      'INSERT INTO chat_history (session_id, role, content, tool_used, structured_data) VALUES ($1, $2, $3, $4, $5)',
      [sessionId, 'user', message, null, null]
    );
    await db.query(
      'INSERT INTO chat_history (session_id, role, content, tool_used, structured_data) VALUES ($1, $2, $3, $4, $5)',
      [sessionId, 'assistant', result.message, result.tool_used, result.structured_data ? JSON.stringify(result.structured_data) : null]
    );
  }

  res.json({
    success: true,
    message: result.message,
    tool_used: result.tool_used,
    structured_data: result.structured_data,
    timestamp: result.timestamp,
  });
});

export const getChatHistory = asyncHandler(async (req, res) => {
  const { sessionId } = req.params;
  const result = await db.query(
    'SELECT * FROM chat_history WHERE session_id = $1 ORDER BY created_at ASC',
    [sessionId]
  );
  res.json({ success: true, data: result.rows });
});
