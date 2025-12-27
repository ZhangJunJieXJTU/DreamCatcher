import { useEffect, useRef, useState } from 'react';

// Type definitions for Web Speech API
interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  onresult: (event: any) => void;
  onerror: (event: any) => void;
  onend: () => void;
}

declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

export const useSpeechRecognition = (isListening: boolean) => {
  const [transcript, setTranscript] = useState('');
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    // Browser support check
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      console.warn("Browser does not support Speech Recognition");
      return;
    }

    // Initialize only once
    if (!recognitionRef.current) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'zh-CN'; // Chinese (China)
      
      recognition.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }
        
        // We need to accumulate final transcripts if we want to keep history,
        // but for now, let's just show what the API returns as the full session
        // Note: Chrome's Web Speech API implementation of 'continuous' keeps history in event.results
        
        const currentTranscript = Array.from(event.results)
          .map((result: any) => result[0].transcript)
          .join('');
          
        setTranscript(currentTranscript);
      };

      recognition.onerror = (event: any) => {
        console.error("Speech recognition error", event.error);
      };

      recognitionRef.current = recognition;
    }

    // Start/Stop logic
    if (isListening) {
      try {
        recognitionRef.current?.start();
      } catch (e) {
        // Sometimes it throws if already started
        console.log("Speech recognition already started");
      }
    } else {
      recognitionRef.current?.stop();
    }

    return () => {
      // Cleanup if component unmounts while listening
      if (isListening) {
        recognitionRef.current?.stop();
      }
    };
  }, [isListening]);

  return { transcript };
};
