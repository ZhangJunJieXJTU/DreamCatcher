import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Download, Share2, Type, Image as ImageIcon, Sparkles, Move, Palette, Check } from 'lucide-react';
import html2canvas from 'html2canvas';
import { useDreamStore } from '../../store/useDreamStore';

// Preset filters
const FILTERS = [
  { name: '原图', class: '' },
  { name: '梦幻', class: 'brightness-110 contrast-90 sepia-[.3] saturate-150' },
  { name: '黑白', class: 'grayscale contrast-125 brightness-90' },
  { name: '鲜艳', class: 'saturate-200 contrast-110' },
  { name: '柔和', class: 'saturate-50 brightness-90 sepia-[.2]' },
];

// Preset fonts
const FONTS = [
  { name: '衬线', class: 'font-serif' },
  { name: '无衬线', class: 'font-sans' },
  { name: '等宽', class: 'font-mono' },
];

export const PostcardView = ({ onClose }: { onClose: () => void }) => {
  const { dreamData } = useDreamStore();
  const postcardRef = useRef<HTMLDivElement>(null);
  
  // State
  const [image, setImage] = useState<string>(dreamData?.imageUrl || '');
  const [content, setContent] = useState<string>(dreamData?.story || '');
  const [filter, setFilter] = useState(FILTERS[0]);
  const [font, setFont] = useState(FONTS[0]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit');

  // Handle image upload
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Generate Postcard
  const generatePostcard = async () => {
    if (!postcardRef.current) return;
    setIsGenerating(true);
    
    try {
      // Small delay to ensure render
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const canvas = await html2canvas(postcardRef.current, {
        scale: 2, // High resolution
        useCORS: true,
        backgroundColor: '#000',
        logging: false,
      });
      
      const dataUrl = canvas.toDataURL('image/png');
      setGeneratedImage(dataUrl);
      setActiveTab('preview');
    } catch (error) {
      console.error('Failed to generate postcard:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  // Download logic
  const handleDownload = () => {
    if (!generatedImage) return;
    const link = document.createElement('a');
    link.href = generatedImage;
    link.download = `dream-postcard-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Web Share
  const handleShare = async () => {
    if (!generatedImage) return;
    
    try {
      const blob = await (await fetch(generatedImage)).blob();
      const file = new File([blob], 'postcard.png', { type: 'image/png' });
      
      if (navigator.share) {
        await navigator.share({
          title: 'My Dream Postcard',
          text: 'Check out this dream I captured!',
          files: [file],
        });
      } else {
        alert('Web Share API not supported on this device. Please download the image to share manually.');
      }
    } catch (error) {
      console.error('Share failed:', error);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-md p-4"
    >
      <div className="w-full max-w-6xl h-[90vh] flex flex-col md:flex-row bg-[#0f1115] border border-white/10 rounded-3xl overflow-hidden shadow-2xl">
        
        {/* Left: Editor/Preview Area */}
        <div className="flex-1 bg-black/20 p-8 flex items-center justify-center relative overflow-hidden">
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none"></div>
          
          {activeTab === 'edit' ? (
            <div 
              ref={postcardRef}
              className="relative w-[592px] h-[400px] bg-white shadow-2xl overflow-hidden flex flex-col shrink-0 transform transition-transform duration-300 origin-center"
              style={{ aspectRatio: '1.48/1' }} // Standard Postcard Ratio
            >
              {/* Image Layer */}
              <div className="absolute inset-0 z-0">
                <img 
                  src={image} 
                  alt="Background" 
                  className={`w-full h-full object-cover ${filter.class}`}
                  crossOrigin="anonymous"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-80" />
              </div>

              {/* Content Layer */}
              <div className="relative z-10 h-full flex flex-col justify-end p-8 text-white">
                <div className="flex justify-between items-end">
                  <div className="max-w-[70%]">
                     <p className={`text-lg leading-relaxed mb-4 text-shadow ${font.class}`}>
                      {content.length > 100 ? content.substring(0, 100) + '...' : content}
                    </p>
                    <div className="flex items-center gap-2 opacity-80">
                      <Sparkles size={14} className="text-yellow-400" />
                      <span className="text-xs tracking-[0.2em] uppercase">Dream Catcher</span>
                      <span className="text-xs opacity-60">|</span>
                      <span className="text-xs opacity-60">{new Date().toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            // Preview Image
            generatedImage && (
              <motion.img 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                src={generatedImage} 
                alt="Generated Postcard"
                className="max-w-full max-h-full rounded-lg shadow-2xl border border-white/10"
              />
            )
          )}
        </div>

        {/* Right: Controls */}
        <div className="w-full md:w-96 bg-[#1a1d24] border-l border-white/5 p-6 flex flex-col overflow-y-auto">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-xl font-light text-white tracking-wide">明信片工坊</h3>
            <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full text-white/40 hover:text-white transition-colors">
              <X size={20} />
            </button>
          </div>

          {/* Tabs */}
          <div className="flex p-1 bg-white/5 rounded-xl mb-8">
            <button 
              onClick={() => setActiveTab('edit')}
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${activeTab === 'edit' ? 'bg-dream-accent text-black shadow-lg' : 'text-white/40 hover:text-white'}`}
            >
              编辑
            </button>
            <button 
              onClick={() => {
                if (!generatedImage) generatePostcard();
                else setActiveTab('preview');
              }}
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${activeTab === 'preview' ? 'bg-dream-accent text-black shadow-lg' : 'text-white/40 hover:text-white'}`}
            >
              预览
            </button>
          </div>

          <div className="space-y-8 flex-1">
            {/* Image Controls */}
            <div className="space-y-4">
              <label className="text-xs uppercase tracking-widest text-white/40 flex items-center gap-2">
                <ImageIcon size={14} /> 背景图片
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="cursor-pointer flex items-center justify-center h-12 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-xs text-white/60 hover:text-white transition-colors">
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  <span>上传本地图片</span>
                </label>
                <button 
                  onClick={() => setImage(dreamData?.imageUrl || '')}
                  className="h-12 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-xs text-white/60 hover:text-white transition-colors"
                >
                  重置梦境
                </button>
              </div>
            </div>

            {/* Content Controls */}
            <div className="space-y-4">
              <label className="text-xs uppercase tracking-widest text-white/40 flex items-center gap-2">
                <Type size={14} /> 寄语内容
              </label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                maxLength={200}
                className="w-full h-24 bg-black/20 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-dream-accent/50 transition-colors resize-none"
                placeholder="写下你的梦境寄语..."
              />
            </div>

            {/* Filters */}
            <div className="space-y-4">
              <label className="text-xs uppercase tracking-widest text-white/40 flex items-center gap-2">
                <Palette size={14} /> 滤镜风格
              </label>
              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                {FILTERS.map(f => (
                  <button
                    key={f.name}
                    onClick={() => setFilter(f)}
                    className={`px-4 py-2 rounded-lg text-xs border transition-all whitespace-nowrap ${filter.name === f.name ? 'bg-dream-accent text-black border-dream-accent' : 'bg-white/5 border-white/10 text-white/60 hover:text-white'}`}
                  >
                    {f.name}
                  </button>
                ))}
              </div>
            </div>

             {/* Fonts */}
             <div className="space-y-4">
              <label className="text-xs uppercase tracking-widest text-white/40 flex items-center gap-2">
                <Type size={14} /> 字体样式
              </label>
              <div className="flex gap-2">
                {FONTS.map(f => (
                  <button
                    key={f.name}
                    onClick={() => setFont(f)}
                    className={`flex-1 py-2 rounded-lg text-xs border transition-all ${font.name === f.name ? 'bg-dream-accent text-black border-dream-accent' : 'bg-white/5 border-white/10 text-white/60 hover:text-white'}`}
                  >
                    {f.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-6 border-t border-white/10 space-y-3">
            {activeTab === 'edit' ? (
              <button 
                onClick={generatePostcard}
                disabled={isGenerating}
                className="w-full h-12 bg-dream-accent hover:bg-dream-accent/90 text-black font-bold rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50"
              >
                {isGenerating ? (
                  <span className="animate-pulse">生成中...</span>
                ) : (
                  <>
                    <Sparkles size={18} />
                    <span>生成明信片</span>
                  </>
                )}
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <button 
                  onClick={handleDownload}
                  className="h-12 bg-white text-black font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-gray-200 transition-colors"
                >
                  <Download size={18} />
                  <span>下载</span>
                </button>
                <button 
                  onClick={handleShare}
                  className="h-12 bg-green-500 text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-green-600 transition-colors"
                >
                  <Share2 size={18} />
                  <span>分享</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
