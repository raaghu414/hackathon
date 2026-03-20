'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Brain, Zap, Clock, Info } from 'lucide-react';

export default function MemorySidebar() {
  const [lessons, setLessons] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchHistory() {
      try {
        const res = await fetch('/api/hindsight/history');
        const data = await res.json();
        if (Array.isArray(data)) {
          setLessons(data);
        }
      } catch (err) {
        console.error('Failed to fetch history:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchHistory();
  }, []);

  return (
    <div className="flex flex-col h-full p-6 space-y-8">
      <div>
        <h3 className="text-xl font-bold flex items-center gap-2 mb-2">
          <Brain className="w-5 h-5 text-blue-500" />
          Neural Memory
        </h3>
        <p className="text-sm text-zinc-500">
          Visualizing the persistent knowledge extracted from your feedback.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        <StatCard 
          icon={<Zap className="w-4 h-4" />} 
          label="Lessons" 
          value={lessons.length.toString()} 
          color="text-yellow-400" 
        />
        <StatCard 
          icon={<Clock className="w-4 h-4" />} 
          label="Up-to-date" 
          value="100%" 
          color="text-green-400" 
        />
      </div>

      {/* Lessons List */}
      <div className="flex-1 space-y-4 overflow-y-auto">
        <h4 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
          Recent Refinements
        </h4>
        
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-20 glass-card animate-pulse" />
            ))}
          </div>
        ) : lessons.length === 0 ? (
          <div className="text-center py-10 glass-card">
            <Info className="w-8 h-8 text-zinc-600 mx-auto mb-2" />
            <p className="text-xs text-zinc-500">No lessons learned yet. Correct me during chat!</p>
          </div>
        ) : (
          lessons.map((lesson, i) => (
            <motion.div
              key={lesson.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.1 }}
              className="glass-card hover:border-blue-500/30 group"
            >
              <p className="text-sm text-zinc-300 leading-relaxed group-hover:text-white transition-colors">
                "{lesson.lesson_learned}"
              </p>
              <div className="mt-3 flex items-center justify-between">
                <span className="text-[10px] text-zinc-600 font-mono">
                  {new Date(lesson.created_at).toLocaleDateString()}
                </span>
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full shadow-[0_0_8px_rgba(59,130,246,0.5)]" />
              </div>
            </motion.div>
          ))
        )}
      </div>

      <div className="p-4 glass rounded-xl border-blue-500/10 bg-blue-500/5">
        <p className="text-[10px] text-blue-400/80 leading-snug">
          Hindsight AI automatically injects these lessons into its prompt context when similar queries are detected.
        </p>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, color }: any) {
  return (
    <div className="glass-card !p-4 flex flex-col items-center text-center">
      <div className={`mb-1 ${color}`}>{icon}</div>
      <div className="text-lg font-bold">{value}</div>
      <div className="text-[10px] text-zinc-500 uppercase tracking-tighter">{label}</div>
    </div>
  );
}
