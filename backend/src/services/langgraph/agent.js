import { ChatGroq } from '@langchain/groq';
import { HumanMessage, AIMessage, SystemMessage } from '@langchain/core/messages';
import { StateGraph, MessagesAnnotation, START, END } from '@langchain/langgraph';
import { ToolNode } from '@langchain/langgraph/prebuilt';
import { config } from '../../config/index.js';
import {
  logInteractionTool,
  editInteractionTool,
  clearFormTool,
  addAttendeeTool,
  setFollowupTool,
} from './tools/index.js';

const tools = [logInteractionTool, editInteractionTool, clearFormTool, addAttendeeTool, setFollowupTool];

const SYSTEM_PROMPT = `You are an AI assistant for a Healthcare CRM system. You MUST use tools to process user requests. NEVER just describe what you would do - ALWAYS call the appropriate tool.

RULES:
- When a user describes ANY interaction, meeting, call, or encounter with a doctor/HCP, you MUST call log_interaction
- When a user mentions people attending, you MUST call add_attendee
- When a user wants to change a field, you MUST call edit_interaction
- When a user wants to reset, you MUST call clear_form
- When a user mentions follow-up actions, you MUST call set_followup
- After calling a tool, confirm what was done in your response

Available tools:
1. log_interaction - Parameters: name, hospital, type, topics, materials, samples, sentiment, outcome, date, time, attendees
2. edit_interaction - Parameters: field, value
3. clear_form - No parameters needed
4. add_attendee - Parameters: name, role
5. set_followup - Parameters: outcome, nextAction, reminderDate, notes

IMPORTANT: For log_interaction, use these exact parameter names:
- name: Doctor/HCP name
- hospital: Hospital name
- type: meeting, call, email, conference, or hospital_visit
- topics: array of strings or comma-separated string
- materials: array of strings or comma-separated string
- samples: array of strings or comma-separated string
- sentiment: positive, neutral, or negative
- outcome: What was the result
- date: Date string
- time: Time string
- attendees: array of strings or comma-separated string

If the user's message describes an interaction with a healthcare professional, ALWAYS call log_interaction with extracted data. Never just say you'll log it - actually call the tool.`;

function createLLM() {
  return new ChatGroq({
    apiKey: config.groqApiKey,
    model: config.groqModel,
    temperature: 0.3,
    maxTokens: 2048,
  }).bindTools(tools);
}

function shouldContinue({ messages }) {
  const lastMessage = messages[messages.length - 1];
  if (lastMessage.tool_calls?.length) return 'tools';
  return END;
}

async function callModel(state) {
  const llm = createLLM();
  const response = await llm.invoke(state.messages);
  return { messages: [response] };
}

function callTools(state) {
  const toolNode = new ToolNode(tools);
  return toolNode.invoke(state);
}

const workflow = new StateGraph(MessagesAnnotation)
  .addNode('agent', callModel)
  .addNode('tools', callTools)
  .addEdge(START, 'agent')
  .addConditionalEdges('agent', shouldContinue, { tools: 'tools', [END]: END })
  .addEdge('tools', 'agent');

export const graph = workflow.compile();

export async function processMessage(userMessage, history = []) {
  const messages = [
    new SystemMessage(SYSTEM_PROMPT),
    ...history.map((m) =>
      m.role === 'user' ? new HumanMessage(m.content) : new AIMessage(m.content)
    ),
    new HumanMessage(userMessage),
  ];

  const result = await graph.invoke({ messages });

  let toolUsed = null;
  let structuredData = null;
  let allToolData = {};

  for (const msg of result.messages) {
    if (msg.tool_calls?.length) {
      for (const tc of msg.tool_calls) {
        if (tc.name === 'log_interaction') {
          toolUsed = 'log_interaction';
        } else if (!toolUsed) {
          toolUsed = tc.name;
        }
      }
    }
    if (msg.name && msg.content) {
      try {
        const parsed = JSON.parse(msg.content);
        if (parsed.data) {
          allToolData[parsed.tool || msg.name] = parsed.data;
          if (parsed.tool === 'log_interaction' || (!structuredData && parsed.data.hcpName)) {
            structuredData = parsed.data;
            toolUsed = parsed.tool || msg.name;
          }
        }
      } catch {}
    }
  }

  if (!structuredData && Object.keys(allToolData).length > 0) {
    const logData = allToolData['log_interaction'];
    if (logData) {
      structuredData = logData;
    } else {
      structuredData = Object.values(allToolData)[0];
    }
  }

  if (structuredData && Object.keys(allToolData).length > 1) {
    for (const [toolName, toolData] of Object.entries(allToolData)) {
      if (toolData !== structuredData) {
        Object.assign(structuredData, toolData);
      }
    }
  }

  const finalMessage = result.messages[result.messages.length - 1];
  const responseText =
    typeof finalMessage.content === 'string'
      ? finalMessage.content
      : Array.isArray(finalMessage.content)
      ? finalMessage.content.map((c) => c.text || '').join('')
      : 'I processed your request.';

  return {
    success: true,
    message: responseText,
    tool_used: toolUsed,
    structured_data: structuredData,
    timestamp: new Date().toISOString(),
  };
}
