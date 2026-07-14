import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api.js';
import toast from 'react-hot-toast';

export const saveInteraction = createAsyncThunk(
  'interaction/save',
  async (formData, { rejectWithValue }) => {
    try {
      const response = await api.post('/form', formData);
      toast.success('Interaction saved successfully!');
      return response.data;
    } catch (error) {
      toast.error('Failed to save interaction');
      return rejectWithValue(error.response?.data || { message: 'Failed to save' });
    }
  }
);

const initialState = {
  hcpName: '',
  hospital: '',
  interactionType: '',
  date: new Date().toISOString().split('T')[0],
  time: new Date().toTimeString().slice(0, 5),
  attendees: [],
  topicsDiscussed: '',
  materialsShared: [],
  samplesDistributed: [],
  sentiment: '',
  outcome: '',
  followupActions: '',
  isSaving: false,
  lastSavedId: null,
};

const interactionSlice = createSlice({
  name: 'interaction',
  initialState,
  reducers: {
    updateField: (state, action) => {
      const { field, value } = action.payload;
      state[field] = value;
    },
    applyStructuredData: (state, action) => {
      const data = action.payload;
      if (data.hcpName !== undefined) state.hcpName = data.hcpName;
      if (data.hospital !== undefined) state.hospital = data.hospital;
      if (data.interactionType !== undefined) state.interactionType = data.interactionType;
      if (data.date !== undefined) state.date = data.date;
      if (data.time !== undefined) state.time = data.time;
      if (data.topicsDiscussed !== undefined) state.topicsDiscussed = Array.isArray(data.topicsDiscussed) ? data.topicsDiscussed.join(', ') : data.topicsDiscussed;
      if (data.materialsShared !== undefined) state.materialsShared = Array.isArray(data.materialsShared) ? data.materialsShared : [];
      if (data.samplesDistributed !== undefined) state.samplesDistributed = Array.isArray(data.samplesDistributed) ? data.samplesDistributed : [];
      if (data.sentiment !== undefined) state.sentiment = data.sentiment;
      if (data.outcome !== undefined) state.outcome = data.outcome;
      if (data.followupActions !== undefined) state.followupActions = data.followupActions;
      if (data.attendees !== undefined) {
        const newAttendees = Array.isArray(data.attendees) ? data.attendees : [];
        const existing = state.attendees.map((a) => (typeof a === 'string' ? a : a.name));
        newAttendees.forEach((att) => {
          const name = typeof att === 'string' ? att : att.name;
          if (!existing.includes(name)) {
            state.attendees.push(att);
          }
        });
      }
    },
    addAttendee: (state, action) => {
      const attendee = action.payload;
      const name = typeof attendee === 'string' ? attendee : attendee.name;
      const exists = state.attendees.some((a) => (typeof a === 'string' ? a : a.name) === name);
      if (!exists) {
        state.attendees.push(attendee);
      }
    },
    removeAttendee: (state, action) => {
      state.attendees = state.attendees.filter((_, i) => i !== action.payload);
    },
    addMaterial: (state, action) => {
      if (!state.materialsShared.includes(action.payload)) {
        state.materialsShared.push(action.payload);
      }
    },
    removeMaterial: (state, action) => {
      state.materialsShared = state.materialsShared.filter((_, i) => i !== action.payload);
    },
    addSample: (state, action) => {
      state.samplesDistributed.push(action.payload);
    },
    removeSample: (state, action) => {
      state.samplesDistributed = state.samplesDistributed.filter((_, i) => i !== action.payload);
    },
    clearForm: (state) => {
      return { ...initialState, date: new Date().toISOString().split('T')[0], time: new Date().toTimeString().slice(0, 5) };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(saveInteraction.pending, (state) => {
        state.isSaving = true;
      })
      .addCase(saveInteraction.fulfilled, (state, action) => {
        state.isSaving = false;
        state.lastSavedId = action.payload.data.id;
      })
      .addCase(saveInteraction.rejected, (state) => {
        state.isSaving = false;
      });
  },
});

export const {
  updateField, applyStructuredData, addAttendee, removeAttendee,
  addMaterial, removeMaterial, addSample, removeSample, clearForm,
} = interactionSlice.actions;

export default interactionSlice.reducer;
