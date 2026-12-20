import React from 'react';
import { Sparkles, Heart, Shield, Terminal, ArrowUp } from 'lucide-react';

export const Footer: React.FC = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative mt-20 border-t border-white/10 bg-[#08081a]/95 text-white/50 text-xs py-12 px-6 md:px-12 overflow-hidden">
      {/* Frosted Background Lighting Glow */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-3/4 h-32 bg-pink-600/10 blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-pink-500/20 to-cyan-500/20 border border-white/20 flex items-center justify-center text-pink-400">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <div className="font-bold text-white text-sm">GLOSS.3D FROST ENGINE</div>
            <p className="text-[11px] text-white/60 flex items-center gap-1 mt-0.5">
              Crafted with <Heart className="w-3 h-3 text-pink-500 fill-pink-500 inline" /> for fluid 3D frosted glass experiences
            </p>
          </div>
        </div>

        <div className="flex items-center gap-6 text-white/70 text-xs">
          <span className="flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5 text-cyan-400" />
            Hardware Accelerated WebGL
          </span>
          <span className="flex items-center gap-1.5">
            <Terminal className="w-3.5 h-3.5 text-pink-400" />
            60FPS Specular Shader
          </span>
        </div>

        <button
          onClick={scrollToTop}
          className="p-3 rounded-full bg-white/5 border border-white/15 text-white/80 hover:text-white hover:bg-white/10 hover:border-pink-400/50 transition-all flex items-center gap-2 text-xs font-semibold backdrop-blur-md"
        >
          <span>Back to Top</span>
          <ArrowUp className="w-3.5 h-3.5 text-pink-400" />
        </button>
      </div>
    </footer>
  );
};

