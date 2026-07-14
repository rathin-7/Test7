import { DynamicTool } from '@langchain/core/tools';
import { z } from 'zod';

const editInteractionSchema = z.object({
  field: z.string().describe('Field name to update'),
  value: z.any().describe('New value for the field'),
});

export const editInteractionTool = new DynamicTool({
  name: 'edit_interaction',
  description: 'Edit a specific field in the current interaction form. Use this to update individual fields without overwriting others.',
  schema: editInteractionSchema,
  func: async (input) => {
    return JSON.stringify({
      success: true,
      tool: 'edit_interaction',
      data: { field: input.field, value: input.value },
    });
  },
});
