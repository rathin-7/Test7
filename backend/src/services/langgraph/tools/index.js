import { tool } from '@langchain/core/tools';
import { z } from 'zod';

function toArray(val) {
  if (!val) return [];
  if (Array.isArray(val)) return val;
  if (typeof val === 'string') return val.split(',').map(s => s.trim()).filter(Boolean);
  return [String(val)];
}

const DAY_NAMES = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

function parseDateInput(input) {
  if (!input || typeof input !== 'string') return new Date().toISOString().split('T')[0];
  const s = input.trim();
  if (!s) return new Date().toISOString().split('T')[0];

  const today = new Date();

  const clean = s.toLowerCase().replace(/[.,!?;:]+$/, '').trim();

  if (/\btoday\b/.test(clean)) return today.toISOString().split('T')[0];
  if (/\byesterday\b/.test(clean)) { const d = new Date(today); d.setDate(d.getDate() - 1); return d.toISOString().split('T')[0]; }
  if (/\btomorrow\b/.test(clean)) { const d = new Date(today); d.setDate(d.getDate() + 1); return d.toISOString().split('T')[0]; }

  if (/\bnext\s+(sunday|monday|tuesday|wednesday|thursday|friday|saturday)\b/.test(clean)) {
    const match = clean.match(/\bnext\s+(sunday|monday|tuesday|wednesday|thursday|friday|saturday)\b/);
    const targetDay = DAY_NAMES.indexOf(match[1]);
    const d = new Date(today);
    const currentDay = d.getDay();
    let diff = targetDay - currentDay;
    if (diff <= 0) diff += 7;
    d.setDate(d.getDate() + diff);
    return d.toISOString().split('T')[0];
  }

  if (/\blast\s+(sunday|monday|tuesday|wednesday|thursday|friday|saturday)\b/.test(clean)) {
    const match = clean.match(/\blast\s+(sunday|monday|tuesday|wednesday|thursday|friday|saturday)\b/);
    const targetDay = DAY_NAMES.indexOf(match[1]);
    const d = new Date(today);
    const currentDay = d.getDay();
    let diff = currentDay - targetDay;
    if (diff <= 0) diff += 7;
    d.setDate(d.getDate() - diff);
    return d.toISOString().split('T')[0];
  }

  if (/\b(this|next)\s+(week|month)\b/.test(clean)) return today.toISOString().split('T')[0];
  if (/\b(this|last)\s+(morning|afternoon|evening|night|tonight)\b/.test(clean)) return today.toISOString().split('T')[0];
  if (/\btonight\b/.test(clean)) return today.toISOString().split('T')[0];

  const isoMatch = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (isoMatch) {
    const y = parseInt(isoMatch[1], 10);
    const m = parseInt(isoMatch[2], 10);
    const d = parseInt(isoMatch[3], 10);
    if (m >= 1 && m <= 12 && d >= 1 && d <= 31) {
      return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    }
  }

  const monthNames = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
  const monthAbbr = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

  const longMonthDayYear = s.match(/\b(january|february|march|april|may|june|july|august|september|october|november|december)\s+(\d{1,2}),?\s*(\d{4})\b/i);
  if (longMonthDayYear) {
    const m = monthNames.indexOf(longMonthDayYear[1].toLowerCase()) + 1;
    const d = parseInt(longMonthDayYear[2], 10);
    const y = parseInt(longMonthDayYear[3], 10);
    return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  }

  const dayMonthYear = s.match(/\b(\d{1,2})\s+(january|february|march|april|may|june|july|august|september|october|november|december)\s+(\d{4})\b/i);
  if (dayMonthYear) {
    const d = parseInt(dayMonthYear[1], 10);
    const m = monthNames.indexOf(dayMonthYear[2].toLowerCase()) + 1;
    const y = parseInt(dayMonthYear[3], 10);
    return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  }

  const slashMatch = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (slashMatch) {
    const d = parseInt(slashMatch[1], 10);
    const m = parseInt(slashMatch[2], 10);
    const y = parseInt(slashMatch[3], 10);
    if (m >= 1 && m <= 12 && d >= 1 && d <= 31) {
      return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    }
  }

  const dayMonthAbbr = s.match(/\b(\d{1,2})\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\b/i);
  if (dayMonthAbbr) {
    const d = parseInt(dayMonthAbbr[1], 10);
    const m = monthAbbr.indexOf(dayMonthAbbr[2].toLowerCase()) + 1;
    const y = today.getFullYear();
    return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  }

  const monthAbbrDay = s.match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\s+(\d{1,2})\b/i);
  if (monthAbbrDay) {
    const m = monthAbbr.indexOf(monthAbbrDay[1].toLowerCase()) + 1;
    const d = parseInt(monthAbbrDay[2], 10);
    const y = today.getFullYear();
    return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  }

  if (/^\d{1,2}$/.test(s)) {
    const d = parseInt(s, 10);
    if (d >= 1 && d <= 31) {
      const y = today.getFullYear();
      const m = today.getMonth() + 1;
      return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    }
  }

  return today.toISOString().split('T')[0];
}

function parseTimeInput(input) {
  if (!input || typeof input !== 'string') return new Date().toTimeString().slice(0, 5);
  const s = input.trim();
  if (!s) return new Date().toTimeString().slice(0, 5);

  const clean = s.toLowerCase().replace(/[.,!?;:]+$/, '').trim();

  if (/\bnoon\b/.test(clean)) return '12:00';
  if (/\bmidnight\b/.test(clean)) return '00:00';

  const twelveHour = clean.match(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/);
  if (twelveHour) {
    let h = parseInt(twelveHour[1], 10);
    const min = twelveHour[2] ? parseInt(twelveHour[2], 10) : 0;
    const period = twelveHour[3];
    if (period === 'am') {
      if (h === 12) h = 0;
    } else {
      if (h !== 12) h += 12;
    }
    return `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
  }

  const twentyFour = clean.match(/\b(\d{1,2}):(\d{2})\b/);
  if (twentyFour) {
    const h = parseInt(twentyFour[1], 10);
    const m = parseInt(twentyFour[2], 10);
    if (h >= 0 && h <= 23 && m >= 0 && m <= 59) {
      return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    }
  }

  if (/^\d{1,2}$/.test(s)) {
    const h = parseInt(s, 10);
    if (h >= 0 && h <= 23) return `${String(h).padStart(2, '0')}:00`;
  }

  if (/\bmorning\b/.test(clean)) return '09:00';
  if (/\bafternoon\b/.test(clean)) return '14:00';
  if (/\bevening\b/.test(clean)) return '18:00';
  if (/\bnight\b/.test(clean)) return '20:00';

  return new Date().toTimeString().slice(0, 5);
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
      date: parseDateInput(date),
      time: parseTimeInput(time),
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
    let normalizedValue = value;
    if (field === 'date' || field === 'reminderDate') {
      normalizedValue = parseDateInput(value);
    } else if (field === 'time') {
      normalizedValue = parseTimeInput(value);
    }
    return JSON.stringify({
      success: true,
      tool: 'edit_interaction',
      data: { field, value: normalizedValue },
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
        reminderDate: parseDateInput(reminderDate),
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
