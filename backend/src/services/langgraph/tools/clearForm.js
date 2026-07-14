import { DynamicTool } from '@langchain/core/tools';
import { z } from 'zod';

const clearFormSchema = z.object({});

export const clearFormTool = new DynamicTool({
  name: 'clear_form',
  description: 'Clear/reset all form fields to empty values',
  schema: clearFormSchema,
  func: async () => {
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
});
