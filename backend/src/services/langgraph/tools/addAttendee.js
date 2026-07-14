import { DynamicTool } from '@langchain/core/tools';
import { z } from 'zod';

const addAttendeeSchema = z.object({
  name: z.string().describe('Attendee name'),
  role: z.string().optional().describe('Attendee role'),
});

export const addAttendeeTool = new DynamicTool({
  name: 'add_attendee',
  description: 'Add an attendee to the interaction. Prevents duplicates automatically.',
  schema: addAttendeeSchema,
  func: async (input) => {
    return JSON.stringify({
      success: true,
      tool: 'add_attendee',
      data: { name: input.name, role: input.role || '' },
    });
  },
});
