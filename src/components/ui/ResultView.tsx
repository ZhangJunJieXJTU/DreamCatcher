import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Share2, Download, RefreshCw, Sparkles, ThumbsUp, MessageSquare, Calendar as CalendarIcon, Check, Image as ImageIcon } from 'lucide-react';
import { useDreamStore } from '../../store/useDreamStore';
import type { DreamRecord } from '../../store/useDreamStore';
import { PostcardView } from './PostcardView';

const ResultView = () => {
  const { dreamData, reset, saveDream } = useDreamStore();
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [showPostcard, setShowPostcard] = useState(false);

  if (!dreamData) return null;

  const handleSaveToCalendar = () => {
    if (!dreamData) return;
    const today = new Date();
    // Format YYYY-MM-DD manually to avoid timezone issues with toISOString().split('T')[0] sometimes
    const dateKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    
    const newDream: DreamRecord = {
      id: crypto.randomUUID(),
      date: dateKey,
      title: 'Dream ' + dateKey,
      content: dreamData.story,
      tags: [],
      dreamData: dreamData,
      createdAt: Date.now(),
    };
    saveDream(newDream);
    setIsSaved(true);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-full py-10 px-4 relative z-10 overflow-y-auto">
      {showPostcard && <PostcardView onClose={() => setShowPostcard(false)} />}
      <motion.div 
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="glass-card max-w-6xl w-full rounded-3xl overflow-hidden flex flex-col md:flex-row min-h-[600px] mb-8"
      >
        {/* Visual Section */}
        <div className="md:w-5/12 relative overflow-hidden group">
          {/* Use key to force re-render if url changes, though src change should be enough */}
          <motion.img 
            key={dreamData.imageUrl}
            initial={{ scale: 1.1, filter: "blur(10px)" }}
            animate={{ scale: 1, filter: "blur(0px)" }}
            transition={{ duration: 1.5 }}
            src={dreamData.imageUrl} 
            alt="Dream Visualization" 
            className="w-full h-full object-cover"
            onError={(e) => {
               // Fallback if image fails to load
               (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=2568&auto=format&fit=crop";
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-dream-base/90 to-transparent md:bg-gradient-to-l" />
          
          <div className="absolute bottom-6 left-6 right-6">
            <h3 className="text-3xl font-serif text-white text-glow-gold mb-2">梦境启示</h3>
            <div className="h-1 w-20 bg-dream-accent/50 rounded-full" />
          </div>
        </div>

        {/* Text Section */}
        <div className="md:w-7/12 p-8 md:p-12 flex flex-col bg-gradient-to-b from-transparent to-dream-dark/50 overflow-y-auto max-h-[800px]">
          <div className="space-y-8">
            <div>
              <h4 className="text-sm font-bold text-dream-accent tracking-widest uppercase mb-3 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-dream-accent"></span>
                梦境重构
              </h4>
              <p className="text-lg text-gray-200 leading-relaxed font-light italic">
                "{dreamData.story}"
              </p>
            </div>

            <div>
              <h4 className="text-sm font-bold text-dream-highlight tracking-widest uppercase mb-3 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-dream-highlight"></span>
                心理映射
              </h4>
              <p className="text-sm text-gray-300 leading-relaxed font-sans border-l-2 border-dream-highlight/30 pl-4">
                {dreamData.analysis}
              </p>
            </div>

            {/* Today's Suggestions */}
            {dreamData.suggestions && dreamData.suggestions.length > 0 && (
              <div className="bg-white/5 rounded-xl p-6 border border-white/10">
                 <h4 className="text-sm font-bold text-green-400 tracking-widest uppercase mb-4 flex items-center gap-2">
                    <Sparkles size={14} />
                    今日行动建议
                 </h4>
                 <ul className="space-y-3">
                    {dreamData.suggestions.map((suggestion, index) => (
                      <li key={index} className="flex gap-3 text-sm text-gray-300 font-light items-start">
                        <span className="flex-shrink-0 w-5 h-5 rounded-full bg-green-500/20 text-green-400 flex items-center justify-center text-xs mt-0.5">
                          {index + 1}
                        </span>
                        {suggestion}
                      </li>
                    ))}
                 </ul>
              </div>
            )}
            
            {/* Feedback Section */}
            <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs text-gray-400">
               <span>解析是否准确？</span>
               <div className="flex gap-2">
                 <button 
                   onClick={() => setFeedback('useful')}
                   className={`p-2 rounded-full transition-colors ${feedback === 'useful' ? 'bg-green-500/20 text-green-400' : 'hover:bg-white/5'}`}
                 >
                   <ThumbsUp size={14} />
                 </button>
                 <button 
                    onClick={() => setFeedback('comment')}
                    className={`p-2 rounded-full transition-colors ${feedback === 'comment' ? 'bg-blue-500/20 text-blue-400' : 'hover:bg-white/5'}`}
                 >
                   <MessageSquare size={14} />
                 </button>
               </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-4 pt-8 mt-auto">
            <button 
              onClick={handleSaveToCalendar}
              disabled={isSaved}
              className={`flex items-center gap-2 px-6 py-3 rounded-full transition-colors border ${
                isSaved 
                  ? 'bg-green-500/20 text-green-400 border-green-500/20 cursor-default' 
                  : 'bg-dream-accent/20 hover:bg-dream-accent/30 text-dream-accent border-dream-accent/20'
              }`}
            >
              {isSaved ? <Check size={18} /> : <CalendarIcon size={18} />}
              <span className="text-sm font-medium">{isSaved ? '已保存' : '存入日历'}</span>
            </button>
            <button 
              onClick={() => setShowPostcard(true)}
              className="flex items-center gap-2 px-6 py-3 rounded-full bg-white/5 hover:bg-white/10 text-white transition-colors border border-white/10"
            >
              <ImageIcon size={18} />
              <span className="text-sm font-medium">生成明信片</span>
            </button>
            <button 
              onClick={reset}
              className="ml-auto flex items-center gap-2 px-4 py-3 rounded-full text-gray-400 hover:text-white transition-colors"
            >
              <RefreshCw size={18} />
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default ResultView;
