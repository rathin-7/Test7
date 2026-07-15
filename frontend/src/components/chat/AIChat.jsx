import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, User, Loader2, Sparkles, Trash2 } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { sendMessage, clearMessages } from '../../store/slices/chatSlice.js';
import { applyStructuredData, clearForm, updateField } from '../../store/slices/interactionSlice.js';
import { selectChatMessages, selectChatLoading, selectSessionId } from '../../store/selectors/index.js';
import toast from 'react-hot-toast';

const toolHandlers = {
  log_interaction: (data, dispatch) => {
    dispatch(applyStructuredData(data));
    toast.success('Interaction logged via AI');
  },
  edit_interaction: (data, dispatch) => {
    const fieldMap = {
      doctorName: 'hcpName', name: 'hcpName', hcpName: 'hcpName',
      type: 'interactionType', interactionType: 'interactionType',
      topics: 'topicsDiscussed', topicsDiscussed: 'topicsDiscussed',
      materials: 'materialsShared', materialsShared: 'materialsShared',
      samples: 'samplesDistributed', samplesDistributed: 'samplesDistributed',
      followUpActions: 'followupActions', followupActions: 'followupActions',
    };
    const stateField = fieldMap[data.field] || data.field;
    dispatch(updateField({ field: stateField, value: data.value }));
    toast.success(`Updated ${data.field}`);
  },
  clear_form: (_, dispatch) => {
    dispatch(clearForm());
    toast.success('Form cleared');
  },
  add_attendee: (data, dispatch) => {
    dispatch(applyStructuredData({ attendees: [data] }));
    toast.success(`Added attendee: ${data.name}`);
  },
  set_followup: (data, dispatch) => {
    dispatch(applyStructuredData(data));
    toast.success('Follow-up actions set');
  },
};

export default function AIChat() {
  const dispatch = useDispatch();
  const messages = useSelector(selectChatMessages);
  const isLoading = useSelector(selectChatLoading);
  const sessionId = useSelector(selectSessionId);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    const userMessage = input.trim();
    setInput('');

    dispatch({ type: 'chat/addMessage', payload: { role: 'user', content: userMessage, timestamp: new Date().toISOString() } });

    const history = messages.map((m) => ({ role: m.role, content: m.content }));
    const result = await dispatch(sendMessage({ message: userMessage, sessionId, history }));

    if (sendMessage.fulfilled.match(result)) {
      const { tool_used, structured_data } = result.payload;
      if (tool_used && structured_data && toolHandlers[tool_used]) {
        toolHandlers[tool_used](structured_data, dispatch);
      }
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="card h-full flex flex-col overflow-hidden">
      <div className="flex items-center justify-between pb-4 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center shadow-lg shadow-primary-500/20">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">AI Assistant</h2>
            <p className="text-xs text-gray-500">Log interaction details via chat</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-2.5 py-1 bg-green-50 rounded-full">
            <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
            <span className="text-xs text-green-700 font-medium">Online</span>
          </div>
          <button
            onClick={() => { dispatch(clearMessages()); toast.success('Chat cleared'); }}
            className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
            title="Clear chat"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-4 space-y-4">
        {messages.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center h-full text-center"
          >
            <div className="w-16 h-16 bg-primary-50 rounded-2xl flex items-center justify-center mb-4">
              <Sparkles className="w-8 h-8 text-primary-500" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">How can I help you?</h3>
            <p className="text-sm text-gray-500 max-w-xs">
              Describe your HCP interaction and I'll fill out the form for you.
            </p>
            <div className="mt-6 space-y-2">
              {[
                'Log a meeting with Dr. Smith about Cardiology',
                'Add John as an attendee',
                'Set follow-up for next Monday',
              ].map((suggestion, i) => (
                <button
                  key={i}
                  onClick={() => setInput(suggestion)}
                  className="block w-full text-left px-4 py-2 text-sm text-gray-600 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </motion.div>
        )}

        <AnimatePresence>
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Bot className="w-4 h-4 text-primary-600" />
                </div>
              )}
              <div
                className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm ${
                  msg.role === 'user'
                    ? 'bg-primary-600 text-white rounded-br-md'
                    : 'bg-gray-100 text-gray-900 rounded-bl-md'
                }`}
              >
                <p className="whitespace-pre-wrap">{msg.content}</p>
                {msg.toolUsed && (
                  <div className="mt-2 flex items-center gap-1.5 text-xs opacity-70">
                    <Sparkles className="w-3 h-3" />
                    <span>Used tool: {msg.toolUsed}</span>
                  </div>
                )}
                <p className={`text-xs mt-1 ${msg.role === 'user' ? 'text-blue-100' : 'text-gray-400'}`}>
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
              {msg.role === 'user' && (
                <div className="w-8 h-8 bg-gray-200 rounded-lg flex items-center justify-center flex-shrink-0">
                  <User className="w-4 h-4 text-gray-600" />
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {isLoading && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex gap-3"
          >
            <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center flex-shrink-0">
              <Bot className="w-4 h-4 text-primary-600" />
            </div>
            <div className="bg-gray-100 rounded-2xl rounded-bl-md px-4 py-3">
              <div className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 text-primary-500 animate-spin" />
                <span className="text-sm text-gray-500">Thinking...</span>
              </div>
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="pt-4 border-t border-gray-100">
        <div className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Describe your interaction..."
            className="input-field flex-1"
            disabled={isLoading}
          />
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="btn-primary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="w-4 h-4" />
            <span>Log it</span>
          </motion.button>
        </div>
      </div>
    </div>
  );
}
