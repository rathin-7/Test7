import { DynamicTool } from '@langchain/core/tools';
import { z } from 'zod';

const setFollowupSchema = z.object({
  outcome: z.string().optional().describe('Interaction outcome'),
  nextAction: z.string().optional().describe('Next action to take'),
  reminderDate: z.string().optional().describe('Reminder date'),
  notes: z.string().optional().describe('Follow-up notes'),
});

export const setFollowupTool = new DynamicTool({
  name: 'set_followup',
  description: 'Set follow-up actions including outcome, next action, reminder date, and notes',
  schema: setFollowupSchema,
  func: async (input) => {
    return JSON.stringify({
      success: true,
      tool: 'set_followup',
      data: {
        outcome: input.outcome || '',
        followupActions: input.nextAction || '',
        reminderDate: input.reminderDate || '',
        notes: input.notes || '',
      },
    });
  },
});
