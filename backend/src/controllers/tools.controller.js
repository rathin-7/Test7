import { asyncHandler } from '../middleware/asyncHandler.js';
import {
  logInteractionTool,
  editInteractionTool,
  clearFormTool,
  addAttendeeTool,
  setFollowupTool,
} from '../services/langgraph/tools/index.js';

export const getTools = asyncHandler(async (req, res) => {
  const toolsList = [
    { name: 'log_interaction', description: logInteractionTool.description },
    { name: 'edit_interaction', description: editInteractionTool.description },
    { name: 'clear_form', description: clearFormTool.description },
    { name: 'add_attendee', description: addAttendeeTool.description },
    { name: 'set_followup', description: setFollowupTool.description },
  ];
  res.json({ success: true, data: toolsList });
});
