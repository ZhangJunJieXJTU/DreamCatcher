import React, { useEffect, useState } from 'react';
import { Square, Keyboard } from 'lucide-react';
import { motion } from 'framer-motion';
import { useDreamStore } from '../../store/useDreamStore';
import { useSpeechRecognition } from '../../hooks/useSpeechRecognition';

const RecordingView = () => {
  const { stopRecording, setStep, setTranscript } = useDreamStore();
  const { transcript: speechTranscript } = useSpeechRecognition(true);
  const [localText, setLocalText] = useState("");

  // Sync speech result to local text, but append or replace?
  // Let's replace if speech updates, but keep user edits if speech stops.
  // Actually, simplest is: if speechTranscript changes and is longer/different, update localText.
  useEffect(() => {
    if (speechTranscript) {
        // Simple strategy: If speech recognition has new content, update the text area.
        // Users can still edit, but new speech will overwrite or append.
        // To allow both, we could append, but typically users either speak OR type.
        // For now, we update localText when speechTranscript updates.
        setLocalText(speechTranscript);
    }
  }, [speechTranscript]);

  const handleStop = () => {
    // Save final text to store before moving on
    setTranscript(localText);
    stopRecording();
    setStep('processing');
  };

  return (
    <div className="flex flex-col items-center justify-center h-full text-center px-4 relative z-10">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="mb-12 max-w-2xl w-full"
      >
        <h2 className="text-3xl font-light text-white text-glow tracking-widest animate-pulse mb-6">
          正在聆听...
        </h2>
        
        {/* Live Transcript / Input Display */}
        <div className="relative group">
            <textarea 
                value={localText}
                onChange={(e) => setLocalText(e.target.value)}
                placeholder="请讲述你的梦境... (或者直接在这里输入)"
                className="w-full min-h-[120px] p-6 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10 text-lg text-dream-highlight font-light italic focus:outline-none focus:border-dream-accent/50 focus:bg-white/10 transition-all resize-none text-center placeholder:text-white/20"
            />
            <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-50 transition-opacity">
                <Keyboard size={16} className="text-white" />
            </div>
        </div>

        <div className="mt-8 flex gap-1 justify-center h-8 items-end">
           {/* Simple visualizer bars for UI feedback */}
           {[...Array(5)].map((_, i) => (
             <motion.div
               key={i}
               animate={{ 
                 height: speechTranscript ? [10, 40, 10] : [10, 20, 10],
                 backgroundColor: speechTranscript ? "rgba(0, 240, 255, 0.8)" : "rgba(255, 255, 255, 0.2)"
               }}
               transition={{ 
                 duration: speechTranscript ? 0.3 : 1.5, 
                 repeat: Infinity, 
                 delay: i * 0.1 
               }}
               className="w-1 rounded-full"
             />
           ))}
        </div>
      </motion.div>

      <motion.button
        whileHover={{ scale: 1.1, backgroundColor: "rgba(255, 50, 50, 0.2)" }}
        whileTap={{ scale: 0.95 }}
        onClick={handleStop}
        className="flex items-center justify-center w-20 h-20 rounded-full bg-red-500/20 border border-red-500/50 backdrop-blur-sm transition-all duration-300"
      >
        <Square className="w-8 h-8 text-red-400 fill-current" />
      </motion.button>
      
      <p className="mt-4 text-xs text-gray-500 font-mono">
        如果语音识别未响应，请直接在上方输入框中输入
      </p>
    </div>
  );
};

export default RecordingView;
