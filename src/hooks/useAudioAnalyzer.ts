import { useEffect, useRef, useState } from 'react';

export const useAudioAnalyzer = (isListening: boolean) => {
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const dataArrayRef = useRef<Uint8Array | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (isListening) {
      const initAudio = async () => {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          
          if (!audioContextRef.current) {
            audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
          }
          
          const ctx = audioContextRef.current;
          // Resume context if suspended (browser policy)
          if (ctx.state === 'suspended') {
            await ctx.resume();
          }

          const analyser = ctx.createAnalyser();
          analyser.fftSize = 256; // Trade-off resolution for performance
          analyserRef.current = analyser;

          const bufferLength = analyser.frequencyBinCount;
          dataArrayRef.current = new Uint8Array(bufferLength);

          const source = ctx.createMediaStreamSource(stream);
          source.connect(analyser);
          sourceRef.current = source;
          
          setIsReady(true);
        } catch (err) {
          console.error("Error accessing microphone:", err);
        }
      };

      initAudio();
    } else {
      // Cleanup logic
      if (sourceRef.current) {
        sourceRef.current.disconnect();
        sourceRef.current = null;
      }
      setIsReady(false);
    }

    return () => {
       // Optional: Full cleanup on unmount, but we might want to keep context alive
    };
  }, [isListening]);

  const getFrequencyData = () => {
    if (analyserRef.current && dataArrayRef.current) {
      analyserRef.current.getByteFrequencyData(dataArrayRef.current);
      return dataArrayRef.current;
    }
    return null;
  };

  const getAverageFrequency = () => {
    const data = getFrequencyData();
    if (!data) return 0;
    const sum = data.reduce((a, b) => a + b, 0);
    return sum / data.length;
  };

  return { isReady, getFrequencyData, getAverageFrequency };
};
