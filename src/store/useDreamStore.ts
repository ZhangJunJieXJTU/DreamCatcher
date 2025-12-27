import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type AppStep = 'intro' | 'recording' | 'processing' | 'result' | 'calendar';

export interface DreamRecord {
  id: string;
  date: string; // ISO date string YYYY-MM-DD
  title: string;
  content: string;
  tags: string[];
  dreamData: DreamData;
  createdAt: number;
}

interface DreamData {
  imageUrl: string;
  story: string;
  analysis: string;
  suggestions: string[];
}

interface DreamStore {
  step: AppStep;
  isRecording: boolean;
  audioData: Uint8Array | null;
  dreamData: DreamData | null;
  transcript: string;
  savedDreams: DreamRecord[];
  
  setStep: (step: AppStep) => void;
  startRecording: () => void;
  stopRecording: () => void;
  setDreamData: (data: DreamData) => void;
  setTranscript: (text: string) => void;
  saveDream: (record: DreamRecord) => void;
  deleteDream: (id: string) => void;
  reset: () => void;
}

export const useDreamStore = create<DreamStore>()(
  persist(
    (set) => ({
      step: 'intro',
      isRecording: false,
      audioData: null,
      dreamData: null,
      transcript: '',
      savedDreams: [],

      setStep: (step) => set({ step }),
      startRecording: () => set({ isRecording: true, step: 'recording', transcript: '' }),
      stopRecording: () => set({ isRecording: false }), 
      setDreamData: (data) => set({ dreamData: data }),
      setTranscript: (text) => set({ transcript: text }),
      saveDream: (record) => set((state) => ({ 
        savedDreams: [...state.savedDreams, record] 
      })),
      deleteDream: (id) => set((state) => ({
        savedDreams: state.savedDreams.filter(d => d.id !== id)
      })),
      reset: () => set({ step: 'intro', isRecording: false, dreamData: null, audioData: null, transcript: '' }),
    }),
    {
      name: 'dream-storage',
      partialize: (state) => ({ savedDreams: state.savedDreams }),
    }
  )
);
