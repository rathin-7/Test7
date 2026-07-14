import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api.js';

export const sendMessage = createAsyncThunk(
  'chat/sendMessage',
  async ({ message, sessionId, history }, { rejectWithValue }) => {
    try {
      const response = await api.post('/chat', { message, sessionId, history });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || { message: 'Failed to send message' });
    }
  }
);

const chatSlice = createSlice({
  name: 'chat',
  initialState: {
    messages: [],
    isLoading: false,
    error: null,
    sessionId: crypto.randomUUID(),
  },
  reducers: {
    addMessage: (state, action) => {
      state.messages.push(action.payload);
    },
    clearMessages: (state) => {
      state.messages = [];
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(sendMessage.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(sendMessage.fulfilled, (state, action) => {
        state.isLoading = false;
        const { message, tool_used, structured_data } = action.payload;
        state.messages.push({
          role: 'assistant',
          content: message,
          toolUsed: tool_used,
          structuredData: structured_data,
          timestamp: new Date().toISOString(),
        });
      })
      .addCase(sendMessage.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload?.message || 'Failed to send message';
      });
  },
});

export const { addMessage, clearMessages, setError } = chatSlice.actions;
export default chatSlice.reducer;
