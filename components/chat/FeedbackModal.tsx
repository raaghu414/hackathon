'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Send, AlertTriangle } from 'lucide-react';

export default function FeedbackModal({ msgId, onClose, originalQuery }: any) {
  const [correction, setCorrection] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!correction.trim()) return;

    setIsSubmitting(true);
    try {
      await fetch('/api/hindsight', {
        method: 'POST',
        body: JSON.stringify({
          messageId: msgId,
          feedbackScore: -1,
          feedbackText: correction,
          originalQuery
        }),
      });
      setDone(true);
      setTimeout(onClose, 2000);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card w-full max-w-md relative"
      >
        <button 
          onClick={onClose}
          className="absolute right-4 top-4 text-zinc-500 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        {!done ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center gap-3 text-red-400">
              <AlertTriangle className="w-6 h-6" />
              <h3 className="text-xl font-bold">What went wrong?</h3>
            </div>
            
            <p className="text-sm text-zinc-400">
              Your feedback helps me learn. Tell me what I should have said instead or identify the mistake.
            </p>

            <textarea
              autoFocus
              value={correction}
              onChange={(e) => setCorrection(e.target.value)}
              placeholder="Example: 'The boiling time for eggs is 6-10 minutes, not 20.'"
              className="w-full h-32 input-glass resize-none text-sm"
            />

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full btn-primary flex items-center justify-center gap-2"
            >
              {isSubmitting ? 'Analyzing...' : 'Save & Learn'}
              {!isSubmitting && <Send className="w-4 h-4" />}
            </button>
          </form>
        ) : (
          <div className="text-center py-8 space-y-4">
            <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mx-auto border border-green-500/20">
              <Brain className="w-8 h-8 text-green-500" />
            </div>
            <h3 className="text-xl font-bold text-green-400">Lesson Learned!</h3>
            <p className="text-sm text-zinc-400">
              I've analyzed your feedback and will avoid this mistake in the future.
            </p>
          </div>
        )}
      </motion.div>
    </div>
  );
}

function Brain({ className }: any) {
  return (
    <svg 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .52 5.886 3 3 0 1 0 5.174 3.09 3 3 0 0 0 5.174-3.09 4 4 0 0 0 .52-5.886 4 4 0 0 0-2.526-5.77 3 3 0 0 0-5.997-.125z" />
      <path d="M9 13a4.5 4.5 0 0 0 3-4" />
      <path d="M15 13a4.5 4.5 0 0 1-3-4" />
      <path d="M12 13V9" />
    </svg>
  );
}
