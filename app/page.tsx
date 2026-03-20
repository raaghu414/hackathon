'use client';

import { useState, useEffect } from 'react';
import ChatWindow from '@/components/chat/ChatWindow';
import MemorySidebar from '@/components/dashboard/MemorySidebar';
import { Sparkles, Brain, History } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Home() {
  const [activeTab, setActiveTab] = useState<'chat' | 'memory' | 'history'>('chat');

  return (
    <main className="flex h-screen w-full overflow-hidden bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-900/20 via-black to-black">
      {/* Sidebar Navigation */}
      <nav className="w-20 border-r border-white/5 flex flex-col items-center py-8 gap-8 bg-black/40 backdrop-blur-xl">
        <div className="p-3 bg-blue-600 rounded-2xl shadow-lg shadow-blue-500/20">
          <Sparkles className="w-6 h-6 text-white" />
        </div>
        
        <div className="flex flex-col gap-4">
          <SidebarIcon 
            icon={<Brain />} 
            active={activeTab === 'chat'} 
            onClick={() => setActiveTab('chat')} 
            label="Chat"
          />
          <SidebarIcon 
            icon={<History />} 
            active={activeTab === 'memory'} 
            onClick={() => setActiveTab('memory')} 
            label="Memory"
          />
        </div>
      </nav>

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Chat Interface */}
        <section className={`flex-1 flex flex-col ${activeTab !== 'chat' ? 'hidden md:flex' : ''}`}>
          <header className="h-16 border-b border-white/5 flex items-center px-8 justify-between bg-black/20 backdrop-blur-sm">
            <h1 className="text-lg font-semibold flex items-center gap-2">
              <span className="text-blue-500">Hindsight</span> AI
              <span className="text-[10px] bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded-full border border-blue-500/20">Beta</span>
            </h1>
          </header>
          
          <div className="flex-1 overflow-hidden p-6">
            <ChatWindow />
          </div>
        </section>

        {/* Desktop Sidebar (Memory Viz) */}
        <aside className="w-80 border-l border-white/5 hidden lg:block bg-black/20 backdrop-blur-sm overflow-y-auto">
          <MemorySidebar />
        </aside>
      </div>
    </main>
  );
}

function SidebarIcon({ icon, active, onClick, label }: any) {
  return (
    <motion.button
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={`p-3 rounded-xl transition-all group relative duration-300 ${
        active ? 'bg-white/10 text-blue-400' : 'text-zinc-500 hover:text-white'
      }`}
    >
      {icon}
      <span className="absolute left-16 bg-white/10 backdrop-blur-md px-2 py-1 rounded text-xs opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap border border-white/10 z-50">
        {label}
      </span>
    </motion.button>
  );
}
