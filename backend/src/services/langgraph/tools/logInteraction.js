import { DynamicTool } from '@langchain/core/tools';
import { z } from 'zod';

const logInteractionSchema = z.object({
  doctorName: z.string().optional().describe('Name of the HCP/doctor'),
  name: z.string().optional().describe('Name of the HCP/doctor (alternative)'),
  hospital: z.string().optional().describe('Hospital name'),
  type: z.string().optional().describe('Interaction type: meeting, call, email, conference, or hospital_visit'),
  interactionType: z.string().optional().describe('Interaction type: meeting, call, email, conference, or hospital_visit'),
  topics: z.union([z.string(), z.array(z.string())]).optional().describe('Topics discussed'),
  materials: z.union([z.string(), z.array(z.string())]).optional().describe('Materials shared'),
  samples: z.union([z.string(), z.array(z.string())]).optional().describe('Samples distributed'),
  sentiment: z.string().optional().describe('Interaction sentiment: positive, neutral, or negative'),
  summary: z.string().optional().describe('Summary of interaction'),
  outcome: z.string().optional().describe('Interaction outcome'),
  date: z.string().optional().describe('Date of interaction'),
  time: z.string().optional().describe('Time of interaction'),
  attendees: z.union([z.string(), z.array(z.string())]).optional().describe('People who attended'),
});

function toArray(val) {
  if (!val) return [];
  if (Array.isArray(val)) return val;
  if (typeof val === 'string') return val.split(',').map(s => s.trim()).filter(Boolean);
  return [String(val)];
}

export const logInteractionTool = new DynamicTool({
  name: 'log_interaction',
  description: 'Log a new HCP interaction. Extract: doctorName (or name), hospital, type (or interactionType), topics, materials, samples, sentiment, outcome, date, time, attendees.',
  schema: logInteractionSchema,
  func: async (input) => {
    const doctorName = input.doctorName || input.name || '';
    const interactionType = (input.interactionType || input.type || 'meeting').toLowerCase().replace(/\s+/g, '_');
    const data = {
      hcpName: doctorName,
      hospital: input.hospital || '',
      interactionType,
      topicsDiscussed: toArray(input.topics),
      materialsShared: toArray(input.materials),
      samplesDistributed: toArray(input.samples),
      sentiment: (input.sentiment || 'neutral').toLowerCase(),
      outcome: input.outcome || input.summary || '',
      date: input.date || new Date().toISOString().split('T')[0],
      time: input.time || new Date().toTimeString().slice(0, 5),
      attendees: toArray(input.attendees),
    };
    return JSON.stringify({ success: true, tool: 'log_interaction', data });
  },
});
