import { asyncHandler } from '../middleware/asyncHandler.js';
import { db } from '../models/db.js';

export const saveInteraction = asyncHandler(async (req, res) => {
  const {
    hcpName, hospital, interactionType, date, time,
    attendees, topicsDiscussed, materialsShared,
    samplesDistributed, sentiment, outcome, followupActions,
  } = req.body;

  const result = await db.query(
    `INSERT INTO interactions (hcp_name, hospital, interaction_type, date, time, topics_discussed, materials_shared, samples_distributed, sentiment, outcome, followup_actions)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING id`,
    [hcpName, hospital, interactionType, date, time,
     JSON.stringify(topicsDiscussed), JSON.stringify(materialsShared),
     JSON.stringify(samplesDistributed), sentiment, outcome, followupActions]
  );

  const interactionId = result.rows[0].id;

  if (attendees?.length) {
    for (const att of attendees) {
      await db.query(
        'INSERT INTO attendees (interaction_id, name, role) VALUES ($1,$2,$3)',
        [interactionId, att.name || att, att.role || '']
      );
    }
  }

  res.json({ success: true, message: 'Interaction saved', data: { id: interactionId } });
});

export const getInteractions = asyncHandler(async (req, res) => {
  const result = await db.query('SELECT * FROM interactions ORDER BY created_at DESC LIMIT 50');
  res.json({ success: true, data: result.rows });
});

export const getInteraction = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const result = await db.query('SELECT * FROM interactions WHERE id = $1', [id]);
  if (!result.rows.length) {
    return res.status(404).json({ success: false, message: 'Interaction not found' });
  }
  res.json({ success: true, data: result.rows[0] });
});
