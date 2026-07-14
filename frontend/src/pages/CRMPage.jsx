import React from 'react';
import { motion } from 'framer-motion';
import InteractionForm from '../components/form/InteractionForm.jsx';
import AIChat from '../components/chat/AIChat.jsx';

export default function CRMPage() {
  return (
    <div className="flex gap-6 h-[calc(100vh-7rem)]">
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
        className="w-[60%] overflow-y-auto"
      >
        <InteractionForm />
      </motion.div>
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="w-[40%] h-full"
      >
        <AIChat />
      </motion.div>
    </div>
  );
}
