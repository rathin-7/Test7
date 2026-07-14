import { useSelector } from 'react-redux';

export const selectChatMessages = (state) => state.chat.messages;
export const selectChatLoading = (state) => state.chat.isLoading;
export const selectChatError = (state) => state.chat.error;
export const selectSessionId = (state) => state.chat.sessionId;

export const selectInteraction = (state) => state.interaction;
export const selectIsSaving = (state) => state.interaction.isSaving;

export const selectDarkMode = (state) => state.ui.darkMode;
export const selectActiveTab = (state) => state.ui.activeTab;
