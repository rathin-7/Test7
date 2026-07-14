import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Save, RotateCcw, Users, Package, FileText, MessageSquare, Calendar, Clock, Activity } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { updateField, addAttendee, removeAttendee, addMaterial, removeMaterial, addSample, removeSample, clearForm, saveInteraction } from '../../store/slices/interactionSlice.js';
import { selectInteraction, selectIsSaving } from '../../store/selectors/index.js';
import toast from 'react-hot-toast';

const interactionTypes = [
  { value: 'meeting', label: 'Meeting' },
  { value: 'call', label: 'Call' },
  { value: 'email', label: 'Email' },
  { value: 'conference', label: 'Conference' },
  { value: 'hospital_visit', label: 'Hospital Visit' },
];

const sentimentOptions = [
  { value: 'positive', label: 'Positive', color: 'bg-green-100 text-green-700 border-green-200' },
  { value: 'neutral', label: 'Neutral', color: 'bg-gray-100 text-gray-700 border-gray-200' },
  { value: 'negative', label: 'Negative', color: 'bg-red-100 text-red-700 border-red-200' },
];

function FieldWrapper({ label, icon: Icon, children, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay }}
      className="space-y-1.5"
    >
      <label className="label flex items-center gap-2">
        {Icon && <Icon className="w-4 h-4 text-gray-400" />}
        {label}
      </label>
      {children}
    </motion.div>
  );
}

export default function InteractionForm() {
  const dispatch = useDispatch();
  const form = useSelector(selectInteraction);
  const isSaving = useSelector(selectIsSaving);
  const [attendeeInput, setAttendeeInput] = React.useState('');
  const [materialInput, setMaterialInput] = React.useState('');
  const [sampleInput, setSampleInput] = React.useState('');
  const [topicInput, setTopicInput] = React.useState('');

  const handleSave = async () => {
    if (!form.hcpName.trim()) {
      toast.error('Please enter an HCP name');
      return;
    }
    const topicsArray = form.topicsDiscussed
      ? form.topicsDiscussed.split(',').map((t) => t.trim()).filter(Boolean)
      : [];
    await dispatch(saveInteraction({ ...form, topicsDiscussed: topicsArray }));
  };

  const handleAddAttendee = (e) => {
    if (e.key === 'Enter' && attendeeInput.trim()) {
      dispatch(addAttendee(attendeeInput.trim()));
      setAttendeeInput('');
    }
  };

  const handleAddMaterial = (e) => {
    if (e.key === 'Enter' && materialInput.trim()) {
      dispatch(addMaterial(materialInput.trim()));
      setMaterialInput('');
    }
  };

  const handleAddSample = (e) => {
    if (e.key === 'Enter' && sampleInput.trim()) {
      dispatch(addSample(sampleInput.trim()));
      setSampleInput('');
    }
  };

  const handleAddTopic = (e) => {
    if (e.key === 'Enter' && topicInput.trim()) {
      const current = form.topicsDiscussed ? form.topicsDiscussed + ', ' + topicInput.trim() : topicInput.trim();
      dispatch(updateField({ field: 'topicsDiscussed', value: current }));
      setTopicInput('');
    }
  };

  return (
    <div className="card">
      <div className="flex items-center gap-3 pb-5 border-b border-gray-100 mb-6">
        <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center">
          <FileText className="w-5 h-5 text-primary-600" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Log HCP Interaction</h2>
          <p className="text-sm text-gray-500">Fill in the details or use AI to auto-populate</p>
        </div>
      </div>

      <div className="space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <FieldWrapper label="HCP Name" icon={Users} delay={0}>
            <input
              type="text"
              value={form.hcpName}
              onChange={(e) => dispatch(updateField({ field: 'hcpName', value: e.target.value }))}
              placeholder="e.g. Dr. Sarah Johnson"
              className="input-field"
            />
          </FieldWrapper>

          <FieldWrapper label="Hospital" icon={Activity} delay={0.05}>
            <input
              type="text"
              value={form.hospital}
              onChange={(e) => dispatch(updateField({ field: 'hospital', value: e.target.value }))}
              placeholder="e.g. Metro General Hospital"
              className="input-field"
            />
          </FieldWrapper>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <FieldWrapper label="Interaction Type" icon={MessageSquare} delay={0.1}>
            <select
              value={form.interactionType}
              onChange={(e) => dispatch(updateField({ field: 'interactionType', value: e.target.value }))}
              className="input-field"
            >
              <option value="">Select type</option>
              {interactionTypes.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </FieldWrapper>

          <FieldWrapper label="Date" icon={Calendar} delay={0.15}>
            <input
              type="date"
              value={form.date}
              onChange={(e) => dispatch(updateField({ field: 'date', value: e.target.value }))}
              className="input-field"
            />
          </FieldWrapper>

          <FieldWrapper label="Time" icon={Clock} delay={0.2}>
            <input
              type="time"
              value={form.time}
              onChange={(e) => dispatch(updateField({ field: 'time', value: e.target.value }))}
              className="input-field"
            />
          </FieldWrapper>
        </div>

        <FieldWrapper label="Attendees" icon={Users} delay={0.25}>
          <div className="space-y-2">
            <div className="flex gap-2">
              <input
                type="text"
                value={attendeeInput}
                onChange={(e) => setAttendeeInput(e.target.value)}
                onKeyDown={handleAddAttendee}
                placeholder="Type name and press Enter"
                className="input-field"
              />
            </div>
            <AnimatePresence>
              {form.attendees.map((att, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="inline-flex items-center gap-2 px-3 py-1.5 bg-primary-50 text-primary-700 rounded-full text-sm mr-2"
                >
                  <span>{typeof att === 'string' ? att : att.name}</span>
                  <button onClick={() => dispatch(removeAttendee(i))} className="text-primary-400 hover:text-primary-600">×</button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </FieldWrapper>

        <FieldWrapper label="Topics Discussed" icon={MessageSquare} delay={0.3}>
          <div className="space-y-2">
            <input
              type="text"
              value={topicInput}
              onChange={(e) => setTopicInput(e.target.value)}
              onKeyDown={handleAddTopic}
              placeholder="Type topic and press Enter"
              className="input-field"
            />
            {form.topicsDiscussed && (
              <div className="flex flex-wrap gap-2">
                {form.topicsDiscussed.split(',').filter(Boolean).map((topic, i) => (
                  <span key={i} className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm">
                    {topic.trim()}
                  </span>
                ))}
              </div>
            )}
          </div>
        </FieldWrapper>

        <div className="grid grid-cols-2 gap-4">
          <FieldWrapper label="Materials Shared" icon={Package} delay={0.35}>
            <div className="space-y-2">
              <input
                type="text"
                value={materialInput}
                onChange={(e) => setMaterialInput(e.target.value)}
                onKeyDown={handleAddMaterial}
                placeholder="Type material and press Enter"
                className="input-field"
              />
              <AnimatePresence>
                {form.materialsShared.map((mat, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="inline-flex items-center gap-2 px-3 py-1.5 bg-purple-50 text-purple-700 rounded-full text-sm mr-2"
                  >
                    <span>{mat}</span>
                    <button onClick={() => dispatch(removeMaterial(i))} className="text-purple-400 hover:text-purple-600">×</button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </FieldWrapper>

          <FieldWrapper label="Samples Distributed" icon={Package} delay={0.4}>
            <div className="space-y-2">
              <input
                type="text"
                value={sampleInput}
                onChange={(e) => setSampleInput(e.target.value)}
                onKeyDown={handleAddSample}
                placeholder="Type sample and press Enter"
                className="input-field"
              />
              <AnimatePresence>
                {form.samplesDistributed.map((sample, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="inline-flex items-center gap-2 px-3 py-1.5 bg-amber-50 text-amber-700 rounded-full text-sm mr-2"
                  >
                    <span>{sample}</span>
                    <button onClick={() => dispatch(removeSample(i))} className="text-amber-400 hover:text-amber-600">×</button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </FieldWrapper>
        </div>

        <FieldWrapper label="Sentiment" icon={Activity} delay={0.45}>
          <div className="flex gap-3">
            {sentimentOptions.map((opt) => (
              <motion.button
                key={opt.value}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => dispatch(updateField({ field: 'sentiment', value: opt.value }))}
                className={`px-4 py-2 rounded-lg border text-sm font-medium transition-all ${
                  form.sentiment === opt.value
                    ? opt.color + ' ring-2 ring-offset-1 ring-current'
                    : 'bg-white border-gray-200 text-gray-500 hover:border-gray-300'
                }`}
              >
                {opt.label}
              </motion.button>
            ))}
          </div>
        </FieldWrapper>

        <FieldWrapper label="Outcome" icon={FileText} delay={0.5}>
          <textarea
            value={form.outcome}
            onChange={(e) => dispatch(updateField({ field: 'outcome', value: e.target.value }))}
            placeholder="Summarize the interaction outcome..."
            rows={3}
            className="input-field resize-none"
          />
        </FieldWrapper>

        <FieldWrapper label="Follow-up Actions" icon={Calendar} delay={0.55}>
          <textarea
            value={form.followupActions}
            onChange={(e) => dispatch(updateField({ field: 'followupActions', value: e.target.value }))}
            placeholder="Describe follow-up actions..."
            rows={3}
            className="input-field resize-none"
          />
        </FieldWrapper>

        <div className="flex gap-3 pt-4 border-t border-gray-100">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleSave}
            disabled={isSaving}
            className="btn-primary flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            {isSaving ? 'Saving...' : 'Save Interaction'}
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => dispatch(clearForm())}
            className="btn-secondary flex items-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            Clear
          </motion.button>
        </div>
      </div>
    </div>
  );
}
