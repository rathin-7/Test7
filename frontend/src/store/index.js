import { configureStore } from '@reduxjs/toolkit';
import chatReducer from './slices/chatSlice.js';
import interactionReducer from './slices/interactionSlice.js';
import uiReducer from './slices/uiSlice.js';

export const store = configureStore({
  reducer: {
    chat: chatReducer,
    interaction: interactionReducer,
    ui: uiReducer,
  },
});
