import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useMindMapStore } from '@/store/mindMapStore';

export const CoreInput: React.FC = () => {
  const [word, setWord] = useState('');
  const [isAnimating, setIsAnimating] = useState(false);
  const { initializeMindMap, isInitialized } = useMindMapStore();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!word.trim()) return;

    setIsAnimating(true);
    setTimeout(() => {
      initializeMindMap(word.trim());
      setIsAnimating(false);
      setWord('');
    }, 300);
  };

  if (isInitialized) {
    return null;
  }

  return (
    <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
      <div className="text-center pointer-events-auto">
        <div className="mb-8">
          <h1
            className="
              text-5xl font-bold mb-4 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400
              bg-clip-text text-transparent
            "
            style={{ letterSpacing: '0.05em' }}
          >
            联想头脑风暴
          </h1>
          <p className="text-white/50 text-lg">
            输入一个核心词，让灵感无限发散
          </p>
        </div>

        <form onSubmit={handleSubmit} className="relative max-w-md mx-auto">
          <div
            className="
              absolute -inset-4 bg-gradient-to-r from-blue-500/30 via-purple-500/30 to-pink-500/30
              blur-3xl rounded-full animate-pulse
            "
          />

          <div className="relative flex items-center">
            <input
              type="text"
              value={word}
              onChange={(e) => setWord(e.target.value)}
              placeholder="输入核心词..."
              className="
                w-full px-6 py-4 pr-24 text-lg
                bg-slate-900/80 backdrop-blur-xl
                border-2 border-white/10 rounded-2xl
                text-white placeholder-white/30
                outline-none focus:border-blue-500/50
                transition-all duration-300
                focus:shadow-lg focus:shadow-blue-500/20
              "
              style={{ transition: 'all 0.3s ease' }}
              autoFocus
            />
            <button
              type="submit"
              disabled={!word.trim() || isAnimating}
              className={`
                absolute right-2 px-5 py-2.5 rounded-xl
                font-medium text-sm
                transition-all duration-300
                flex items-center gap-2
                ${word.trim() && !isAnimating
                  ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:from-blue-400 hover:to-purple-400 hover:scale-105 active:scale-95 shadow-lg shadow-blue-500/30'
                  : 'bg-white/5 text-white/20 cursor-not-allowed'
                }
              `}
            >
              <Sparkles size={16} />
              <span>生成</span>
            </button>
          </div>
        </form>

        <div className="mt-10 flex flex-wrap justify-center gap-2">
          {['创意', '科技', '梦想', '学习', '未来'].map((example) => (
            <button
              key={example}
              onClick={() => setWord(example)}
              className="
                px-4 py-2 rounded-full text-sm
                bg-white/5 text-white/50
                hover:bg-white/10 hover:text-white/70
                transition-all duration-200
                border border-white/5
              "
            >
              {example}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
