import { tool } from '@langchain/core/tools';
import { z } from 'zod';

function toArray(val) {
  if (!val) return [];
  if (Array.isArray(val)) return val;
  if (typeof val === 'string') return val.split(',').map(s => s.trim()).filter(Boolean);
  return [String(val)];
}

export const logInteractionTool = tool(
  async ({ name, hospital, type, topics, materials, samples, sentiment, outcome, date, time, attendees }) => {
    const interactionType = (type || 'meeting').toLowerCase().replace(/\s+/g, '_');
    const data = {
      hcpName: name || '',
      hospital: hospital || '',
      interactionType,
      topicsDiscussed: toArray(topics),
      materialsShared: toArray(materials),
      samplesDistributed: toArray(samples),
      sentiment: (sentiment || 'neutral').toLowerCase(),
      outcome: outcome || '',
      date: date || new Date().toISOString().split('T')[0],
      time: time || new Date().toTimeString().slice(0, 5),
      attendees: toArray(attendees),
    };
    return JSON.stringify({ success: true, tool: 'log_interaction', data });
  },
  {
    name: 'log_interaction',
    description: 'Log a new HCP interaction. You MUST call this when a user describes meeting, calling, or interacting with a doctor or healthcare professional.',
    schema: z.object({
      name: z.string().describe('Full name of the doctor or HCP'),
      hospital: z.string().optional().describe('Hospital or clinic name'),
      type: z.string().optional().describe('Type of interaction: meeting, call, email, conference, or hospital_visit'),
      topics: z.string().optional().describe('Topics discussed, comma-separated'),
      materials: z.string().optional().describe('Materials shared, comma-separated'),
      samples: z.string().optional().describe('Samples distributed, comma-separated'),
      sentiment: z.string().optional().describe('Overall sentiment: positive, neutral, or negative'),
      outcome: z.string().optional().describe('Summary of the outcome or result'),
      date: z.string().optional().describe('Date of the interaction'),
      time: z.string().optional().describe('Time of the interaction'),
      attendees: z.string().optional().describe('Other people who attended, comma-separated'),
    }),
  }
);

export const editInteractionTool = tool(
  async ({ field, value }) => {
    return JSON.stringify({
      success: true,
      tool: 'edit_interaction',
      data: { field, value },
    });
  },
  {
    name: 'edit_interaction',
    description: 'Edit a specific field in the interaction form',
    schema: z.object({
      field: z.string().describe('Field name to update'),
      value: z.string().describe('New value for the field'),
    }),
  }
);

export const clearFormTool = tool(
  async () => {
    return JSON.stringify({
      success: true,
      tool: 'clear_form',
      data: {
        hcpName: '',
        hospital: '',
        interactionType: '',
        date: '',
        time: '',
        attendees: [],
        topicsDiscussed: '',
        materialsShared: [],
        samplesDistributed: [],
        sentiment: '',
        outcome: '',
        followupActions: '',
      },
    });
  },
  {
    name: 'clear_form',
    description: 'Clear/reset all form fields to empty values',
    schema: z.object({}),
  }
);

export const addAttendeeTool = tool(
  async ({ name, role }) => {
    return JSON.stringify({
      success: true,
      tool: 'add_attendee',
      data: { name, role: role || '' },
    });
  },
  {
    name: 'add_attendee',
    description: 'Add an attendee to the interaction. Prevents duplicates.',
    schema: z.object({
      name: z.string().describe('Attendee name'),
      role: z.string().optional().describe('Attendee role or title'),
    }),
  }
);

export const setFollowupTool = tool(
  async ({ outcome, nextAction, reminderDate, notes }) => {
    return JSON.stringify({
      success: true,
      tool: 'set_followup',
      data: {
        outcome: outcome || '',
        followupActions: nextAction || '',
        reminderDate: reminderDate || '',
        notes: notes || '',
      },
    });
  },
  {
    name: 'set_followup',
    description: 'Set follow-up actions including outcome, next action, reminder date, and notes',
    schema: z.object({
      outcome: z.string().optional().describe('Interaction outcome'),
      nextAction: z.string().optional().describe('Next action to take'),
      reminderDate: z.string().optional().describe('Reminder date'),
      notes: z.string().optional().describe('Follow-up notes'),
    }),
  }
);
