import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, X, Calendar as CalendarIcon, Save, Trash2, Home } from 'lucide-react';
import { useDreamStore } from '../../store/useDreamStore';
import type { DreamRecord } from '../../store/useDreamStore';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export const CalendarView: React.FC = () => {
  const { setStep, savedDreams, saveDream, deleteDream } = useDreamStore();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDream, setEditingDream] = useState<Partial<DreamRecord> | null>(null);

  // Calendar Logic
  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay();
    return { daysInMonth, firstDay };
  };

  const { daysInMonth, firstDay } = getDaysInMonth(currentDate);

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  };

  const formatDateKey = (year: number, month: number, day: number) => {
    return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  };

  const getDreamsForDate = (dateKey: string) => {
    return savedDreams.filter(d => d.date === dateKey);
  };

  const handleDateClick = (day: number) => {
    const dateKey = formatDateKey(currentDate.getFullYear(), currentDate.getMonth(), day);
    setSelectedDate(dateKey);
    
    // Check if dream exists
    const existingDreams = getDreamsForDate(dateKey);
    if (existingDreams.length > 0) {
      setEditingDream(existingDreams[0]); // Currently supporting 1 dream per day for simplicity, but model supports many
    } else {
      setEditingDream({
        date: dateKey,
        title: '',
        content: '',
        tags: [],
        createdAt: Date.now(),
        // Default empty dream data if manually created
        dreamData: {
          imageUrl: '',
          story: '',
          analysis: '',
          suggestions: []
        }
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (editingDream && editingDream.date) {
      const newDream: DreamRecord = {
        id: editingDream.id || crypto.randomUUID(),
        date: editingDream.date,
        title: editingDream.title || 'Untitled Dream',
        content: editingDream.content || '',
        tags: editingDream.tags || [],
        dreamData: editingDream.dreamData as any,
        createdAt: editingDream.createdAt || Date.now(),
      };
      saveDream(newDream);
      setIsModalOpen(false);
    }
  };

  const handleDelete = () => {
    if (editingDream && editingDream.id) {
      deleteDream(editingDream.id);
      setIsModalOpen(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-4 md:p-8 z-10 relative">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="w-full max-w-4xl bg-black/40 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl"
      >
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center space-x-4">
            <button 
              onClick={() => setStep('intro')}
              className="p-2 hover:bg-white/10 rounded-full transition-colors text-white/60 hover:text-white"
            >
              <Home size={24} />
            </button>
            <div>
              <h2 className="text-3xl font-light text-white tracking-wider">
                {MONTHS[currentDate.getMonth()]} <span className="text-white/40">{currentDate.getFullYear()}</span>
              </h2>
              <p className="text-xs text-white/40 uppercase tracking-widest mt-1">
                {savedDreams.filter(d => d.date.startsWith(formatDateKey(currentDate.getFullYear(), currentDate.getMonth(), 1).substring(0, 7))).length} Dreams Recorded
              </p>
            </div>
          </div>
          <div className="flex space-x-2">
            <button onClick={handlePrevMonth} className="p-2 hover:bg-white/10 rounded-full text-white transition-colors">
              <ChevronLeft size={24} />
            </button>
            <button onClick={handleNextMonth} className="p-2 hover:bg-white/10 rounded-full text-white transition-colors">
              <ChevronRight size={24} />
            </button>
          </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-7 gap-4 mb-4">
          {DAYS.map(day => (
            <div key={day} className="text-center text-white/40 text-sm font-medium tracking-widest uppercase">
              {day}
            </div>
          ))}
        </div>
        
        <div className="grid grid-cols-7 gap-4">
          {/* Empty cells for offset */}
          {Array.from({ length: firstDay }).map((_, i) => (
            <div key={`empty-${i}`} className="aspect-square" />
          ))}

          {/* Days */}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1;
            const dateKey = formatDateKey(currentDate.getFullYear(), currentDate.getMonth(), day);
            const hasDream = getDreamsForDate(dateKey).length > 0;
            const isToday = new Date().toDateString() === new Date(currentDate.getFullYear(), currentDate.getMonth(), day).toDateString();

            return (
              <motion.button
                key={day}
                whileHover={{ scale: 1.05, backgroundColor: "rgba(255,255,255,0.1)" }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleDateClick(day)}
                className={`
                  aspect-square rounded-2xl relative flex flex-col items-center justify-center border transition-all
                  ${isToday ? 'border-purple-500/50 bg-purple-500/10' : 'border-white/5 bg-white/5 hover:border-white/20'}
                  ${hasDream ? 'ring-1 ring-cyan-400/30' : ''}
                `}
              >
                <span className={`text-lg ${isToday ? 'text-purple-300 font-bold' : 'text-white/80'}`}>{day}</span>
                {hasDream && (
                  <div className="absolute bottom-3 w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
                )}
              </motion.button>
            );
          })}
        </div>
      </motion.div>

      {/* Dream Editor/Viewer Modal */}
      <AnimatePresence>
        {isModalOpen && editingDream && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
            onClick={() => setIsModalOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="w-full max-w-2xl bg-[#0f1115] border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              {/* Modal Header */}
              <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-purple-500/20 rounded-lg text-purple-400">
                    <CalendarIcon size={20} />
                  </div>
                  <h3 className="text-xl text-white font-light">
                    {editingDream.date}
                  </h3>
                </div>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="text-white/40 hover:text-white transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              {/* Modal Content */}
              <div className="p-6 overflow-y-auto custom-scrollbar space-y-6">
                
                {/* Image Preview if exists */}
                {editingDream.dreamData?.imageUrl && (
                  <div className="w-full h-48 rounded-xl overflow-hidden relative group">
                     <img 
                      src={editingDream.dreamData.imageUrl} 
                      alt="Dream visualization" 
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  </div>
                )}

                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-widest text-white/40">Title</label>
                  <input
                    type="text"
                    value={editingDream.title}
                    onChange={e => setEditingDream({ ...editingDream, title: e.target.value })}
                    placeholder="Give your dream a name..."
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white placeholder-white/20 focus:outline-none focus:border-purple-500/50 transition-colors"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-widest text-white/40">Details</label>
                  <textarea
                    value={editingDream.content || editingDream.dreamData?.story || ''}
                    onChange={e => setEditingDream({ ...editingDream, content: e.target.value })}
                    placeholder="What happened in your dream?"
                    className="w-full h-40 bg-white/5 border border-white/10 rounded-xl p-4 text-white/80 placeholder-white/20 focus:outline-none focus:border-purple-500/50 transition-colors resize-none leading-relaxed"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-widest text-white/40">Tags (comma separated)</label>
                  <input
                    type="text"
                    value={editingDream.tags?.join(', ')}
                    onChange={e => setEditingDream({ ...editingDream, tags: e.target.value.split(',').map(t => t.trim()) })}
                    placeholder="nightmare, flying, lucid..."
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-sm text-white placeholder-white/20 focus:outline-none focus:border-purple-500/50 transition-colors"
                  />
                </div>

                {/* AI Analysis Section if exists */}
                {editingDream.dreamData?.analysis && (
                  <div className="bg-purple-900/10 border border-purple-500/20 rounded-xl p-4 space-y-2">
                    <h4 className="text-purple-300 text-sm font-medium uppercase tracking-wider">Analysis</h4>
                    <p className="text-white/60 text-sm leading-relaxed">{editingDream.dreamData.analysis}</p>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="p-6 border-t border-white/10 flex justify-between bg-white/5">
                {editingDream.id && (
                  <button 
                    onClick={handleDelete}
                    className="flex items-center space-x-2 text-red-400 hover:text-red-300 transition-colors px-4 py-2 hover:bg-red-500/10 rounded-lg"
                  >
                    <Trash2 size={18} />
                    <span>Delete</span>
                  </button>
                )}
                <div className="flex-1" /> {/* Spacer */}
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="px-6 py-2 text-white/60 hover:text-white transition-colors mr-2"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleSave}
                  className="flex items-center space-x-2 bg-purple-600 hover:bg-purple-500 text-white px-6 py-2 rounded-xl transition-colors shadow-lg shadow-purple-900/20"
                >
                  <Save size={18} />
                  <span>Save Dream</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
