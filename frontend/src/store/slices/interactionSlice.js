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
      const fieldMap = {
        hcpName: 'hcpName', doctorName: 'hcpName', name: 'hcpName',
        hospital: 'hospital',
        interactionType: 'interactionType', type: 'interactionType',
        date: 'date',
        time: 'time',
        topicsDiscussed: 'topicsDiscussed', topics: 'topicsDiscussed',
        materialsShared: 'materialsShared', materials: 'materialsShared',
        samplesDistributed: 'samplesDistributed', samples: 'samplesDistributed',
        sentiment: 'sentiment',
        outcome: 'outcome',
        followupActions: 'followupActions', followUpActions: 'followupActions',
        reminderDate: 'reminderDate',
      };
      Object.keys(data).forEach((key) => {
        const stateKey = fieldMap[key] || key;
        if (state[stateKey] !== undefined && data[key] !== undefined) {
          if (stateKey === 'topicsDiscussed') {
            state[stateKey] = Array.isArray(data[key]) ? data[key].join(', ') : data[key];
          } else if (stateKey === 'materialsShared' || stateKey === 'samplesDistributed') {
            state[stateKey] = Array.isArray(data[key]) ? data[key] : [];
          } else if (stateKey === 'attendees') {
            const newAttendees = Array.isArray(data[key]) ? data[key] : [];
            const existing = state.attendees.map((a) => (typeof a === 'string' ? a : a.name));
            newAttendees.forEach((att) => {
              const attName = typeof att === 'string' ? att : att.name;
              if (!existing.includes(attName)) {
                state.attendees.push(att);
              }
            });
          } else {
            state[stateKey] = data[key];
          }
        }
      });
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
