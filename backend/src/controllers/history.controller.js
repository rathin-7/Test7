import { asyncHandler } from '../middleware/asyncHandler.js';
import { db } from '../models/db.js';

export const getHistory = asyncHandler(async (req, res) => {
  const { search } = req.query;
  let query = 'SELECT * FROM interactions';
  const params = [];

  if (search) {
    query += ' WHERE hcp_name ILIKE $1 OR outcome ILIKE $1';
    params.push(`%${search}%`);
  }

  query += ' ORDER BY created_at DESC LIMIT 100';
  const result = await db.query(query, params);
  res.json({ success: true, data: result.rows });
});

export const searchHCPs = asyncHandler(async (req, res) => {
  const { q } = req.query;
  const result = await db.query(
    'SELECT DISTINCT hcp_name as name, hospital FROM interactions WHERE hcp_name ILIKE $1 LIMIT 10',
    [`%${q || ''}%`]
  );
  res.json({ success: true, data: result.rows });
});

export const searchMaterials = asyncHandler(async (req, res) => {
  const { q } = req.query;
  const result = await db.query(
    'SELECT * FROM materials WHERE name ILIKE $1 LIMIT 10',
    [`%${q || ''}%`]
  );
  res.json({ success: true, data: result.rows });
});
