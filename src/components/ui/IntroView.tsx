import React from 'react';
import { Mic, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';
import { useDreamStore } from '../../store/useDreamStore';

const IntroView = () => {
  const startRecording = useDreamStore((state) => state.startRecording);
  const setStep = useDreamStore((state) => state.setStep);

  return (
    <div className="flex flex-col items-center justify-center h-full text-center px-4 relative z-10">
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        onClick={() => setStep('calendar')}
        className="absolute top-8 right-8 p-3 rounded-full bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors border border-white/5 hover:border-white/20"
      >
        <Calendar size={24} />
      </motion.button>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
        className="mb-12"
      >
        <h1 className="text-6xl md:text-8xl font-serif font-bold text-transparent bg-clip-text bg-gradient-to-r from-dream-accent via-white to-dream-accent text-glow-gold mb-4 tracking-wider">
          Dream Catcher
        </h1>
        <p className="text-xl md:text-2xl text-blue-200 font-light tracking-widest uppercase opacity-80">
          捕捉潜意识的低语
        </p>
      </motion.div>

      <motion.button
        whileHover={{ scale: 1.1, boxShadow: "0 0 30px rgba(212, 175, 55, 0.4)" }}
        whileTap={{ scale: 0.95 }}
        onClick={startRecording}
        className="group relative flex items-center justify-center w-24 h-24 rounded-full bg-dream-dark/50 border border-dream-accent/30 backdrop-blur-sm transition-all duration-300"
      >
        <div className="absolute inset-0 rounded-full border border-dream-accent/20 animate-ping opacity-20"></div>
        <Mic className="w-10 h-10 text-dream-accent group-hover:text-white transition-colors" />
      </motion.button>
      
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.6 }}
        transition={{ delay: 1.5, duration: 1 }}
        className="mt-8 text-sm text-dream-highlight opacity-60 font-mono"
      >
        点击开始记录梦境
      </motion.p>
    </div>
  );
};

export default IntroView;
