import React from 'react';
import ParticleBackground from './components/canvas/ParticleBackground';
import IntroView from './components/ui/IntroView';
import RecordingView from './components/ui/RecordingView';
import ProcessingView from './components/ui/ProcessingView';
import ResultView from './components/ui/ResultView';
import { CalendarView } from './components/ui/CalendarView';
import { useDreamStore } from './store/useDreamStore';
import { AnimatePresence, motion } from 'framer-motion';

function App() {
  const step = useDreamStore((state) => state.step);

  return (
    <div className="relative w-full h-screen overflow-hidden">
      {/* 3D Background - Always rendered but reacts to state */}
      <ParticleBackground />

      {/* Main Content Area */}
      <div className="absolute inset-0 z-10">
        <AnimatePresence mode="wait">
          {step === 'intro' && (
            <motion.div 
              key="intro"
              className="w-full h-full"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 1.1, filter: "blur(10px)" }}
              transition={{ duration: 0.5 }}
            >
              <IntroView />
            </motion.div>
          )}

          {step === 'recording' && (
            <motion.div 
              key="recording"
              className="w-full h-full"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
            >
              <RecordingView />
            </motion.div>
          )}

          {step === 'processing' && (
            <motion.div 
              key="processing"
              className="w-full h-full"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
            >
              <ProcessingView />
            </motion.div>
          )}

          {step === 'result' && (
            <motion.div 
              key="result"
              className="w-full h-full"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
            >
              <ResultView />
            </motion.div>
          )}

          {step === 'calendar' && (
            <motion.div 
              key="calendar"
              className="w-full h-full"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
            >
              <CalendarView />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Ambient overlay for vignette */}
      <div className="absolute inset-0 pointer-events-none bg-radial-gradient from-transparent via-transparent to-dream-base/80 z-0" />
    </div>
  );
}

export default App;
