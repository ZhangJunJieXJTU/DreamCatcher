import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useDreamStore } from '../../store/useDreamStore';
import OpenAI from 'openai';

// === API Configuration ===
// WARNING: In a real production app, NEVER expose your API key in the frontend code.
// It should be handled by a backend proxy. For this demo/prototype, we use it directly.
const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY; 

// Initialize OpenAI Client
// We use 'dangerouslyAllowBrowser: true' because we are running in a browser environment for this demo.
const openai = new OpenAI({
  apiKey: OPENAI_API_KEY,
  dangerouslyAllowBrowser: true,
  baseURL: "https://yinli.one/v1" // Using a proxy if needed, or default
});

// === AI Services ===

/**
 * 1. AI Prompt Optimizer
 * Analyzes the user's dream description and generates a high-quality stable diffusion prompt.
 */
const generateOptimizedPrompt = async (input: string): Promise<string> => {
  try {
    const completion = await openai.chat.completions.create({
      messages: [
        { 
          role: "system", 
          content: "You are an expert Prompt Engineer for Stable Diffusion/Midjourney. Your goal is to convert user's dream descriptions into highly artistic, detailed, and visually stunning image prompts. Output ONLY the prompt, no other text. Keywords should include style, lighting, color palette, and mood. Keep it under 50 words. English only." 
        },
        { 
          role: "user", 
          content: `Dream description: ${input}` 
        }
      ],
      model: "gpt-3.5-turbo",
    });

    return completion.choices[0].message.content || `${input}, surrealist masterpiece, 8k resolution`;
  } catch (error) {
    console.error("AI Prompt Generation Error:", error);
    // Fallback if API fails
    return `${input}, dreamlike atmosphere, artistic interpretation, cinematic lighting, 8k resolution`;
  }
};

/**
 * 2. AI Psychological Analysis & Suggestions
 * Analyzes the dream and provides psychological insights + actionable advice.
 */
const generateAnalysisAndSuggestions = async (input: string) => {
  try {
    const completion = await openai.chat.completions.create({
      messages: [
        { 
          role: "system", 
          content: `You are a professional Jungian Psychologist and Dream Interpreter. 
          Analyze the user's dream and provide a JSON response with the following structure:
          {
            "analysis": "A deep, empathetic psychological interpretation of the dream symbols and potential subconscious meanings (in Chinese, max 100 words).",
            "suggestions": ["Suggestion 1", "Suggestion 2", "Suggestion 3"] (3 actionable, healing, and constructive daily suggestions based on the dream, in Chinese).
          }
          Output ONLY valid JSON.` 
        },
        { 
          role: "user", 
          content: input 
        }
      ],
      model: "gpt-3.5-turbo",
      response_format: { type: "json_object" }
    });

    const result = JSON.parse(completion.choices[0].message.content || "{}");
    return {
        analysis: result.analysis || "梦境解析服务暂时不可用，请稍后再试。",
        suggestions: result.suggestions || ["静心冥想", "记录梦境", "放松身心"]
    };

  } catch (error) {
    console.error("AI Analysis Error:", error);
    // Fallback
    return {
      analysis: "这个梦境充满了神秘的氛围，似乎在向你传达某种难以言说的情绪。潜意识正在通过这些意象引导你关注内在的需求。",
      suggestions: ["给自己一段独处时间", "进行自由书写", "留意生活中的巧合"]
    };
  }
};

/**
 * 3. AI Storyteller
 * Generates a poetic and immersive first-person story opening based on the dream.
 */
const generateStoryWithAI = async (input: string) => {
  try {
    const completion = await openai.chat.completions.create({
      messages: [
        { 
          role: "system", 
          content: "You are a dream weaver and storyteller. Convert the user's dream description into a poetic, first-person narrative opening. Start with '在梦中，'. Use immersive, sensory language (visual, auditory, tactile). Keep it under 50 words. Chinese only." 
        },
        { 
          role: "user", 
          content: input 
        }
      ],
      model: "gpt-3.5-turbo",
    });

    let story = completion.choices[0].message.content || "";
    if (!story.startsWith("在梦中")) {
        story = "在梦中，" + story;
    }
    return story;
  } catch (error) {
    console.error("AI Story Generation Error:", error);
    // Fallback
    const cleanInput = input.trim().replace(/[。\.]$/, '');
    return `在梦中，你${cleanInput}。`;
  }
};

const ProcessingView = () => {
  const { setStep, setDreamData, transcript } = useDreamStore();
  const [statusText, setStatusText] = useState("正在连接集体潜意识...");

  useEffect(() => {
    const processDream = async () => {
      const userInput = transcript || "mysterious dream";

      // Phase 1: AI Prompt Optimization
      setStatusText("AI 正在重构梦境画面...");
      const optimizedPrompt = await generateOptimizedPrompt(userInput);
      console.log("Optimized Prompt:", optimizedPrompt);
      
      // Phase 2: Generate Image (using Pollinations.ai with AI-optimized prompt)
      setStatusText("正在生成梦境影像...");
      const seed = Math.floor(Math.random() * 1000);
      const imageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(optimizedPrompt)}?width=1080&height=720&seed=${seed}&nologo=true`;

      // Preload image
      const img = new Image();
      img.src = imageUrl;
      
      // Phase 3: Parallel AI Analysis & Story Generation
      setStatusText("正在解读潜意识密码...");
      const [aiResult, aiStory] = await Promise.all([
        generateAnalysisAndSuggestions(userInput),
        generateStoryWithAI(userInput),
        new Promise((resolve) => {
            img.onload = resolve;
            setTimeout(resolve, 5000); 
        })
      ]);

      // Phase 4: Construct Result
      const dreamData = {
        imageUrl: imageUrl,
        story: aiStory,
        analysis: aiResult.analysis,
        suggestions: aiResult.suggestions
      };

      setDreamData(dreamData);
      setStep('result');
    };

    processDream();
  }, [setStep, setDreamData, transcript]);

  return (
    <div className="flex flex-col items-center justify-center h-full text-center px-4 relative z-10">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1 }}
        className="max-w-xl w-full flex flex-col items-center"
      >
        <div className="relative w-40 h-40 mb-12 flex items-center justify-center">
           {/* Soft central glow pulse */}
           <div className="absolute inset-0 bg-dream-accent/20 rounded-full blur-3xl animate-pulse"></div>
           
           {/* Thin outer ring 1 */}
           <div className="absolute inset-0 border border-white/10 rounded-full animate-[spin_8s_linear_infinite]"></div>
           
           {/* Thin inner ring 2 (reverse) */}
           <div className="absolute inset-4 border border-white/20 rounded-full animate-[spin_12s_linear_infinite_reverse]"></div>
           
           {/* Orbiting star */}
           <div className="absolute inset-0 animate-[spin_4s_linear_infinite]">
             <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-white rounded-full shadow-[0_0_15px_white]"></div>
           </div>
           
           {/* Center core */}
           <div className="w-2 h-2 bg-white rounded-full shadow-[0_0_20px_white] animate-pulse"></div>
        </div>
        
        <h2 className="text-3xl font-light text-white tracking-[0.2em] mb-4 text-glow">
          正在编织梦境
        </h2>
        
        <div className="h-6 overflow-hidden">
           <motion.p 
             key={statusText}
             initial={{ opacity: 0, y: 10 }}
             animate={{ opacity: 1, y: 0 }}
             exit={{ opacity: 0, y: -10 }}
             className="text-dream-secondary text-sm font-mono tracking-widest uppercase"
           >
             {statusText}
           </motion.p>
        </div>
      </motion.div>
    </div>
  );
};

export default ProcessingView;
