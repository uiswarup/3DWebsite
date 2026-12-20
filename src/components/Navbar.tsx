import React from 'react';
import { Sparkles, Cpu, Layers, Volume2, VolumeX, Download } from 'lucide-react';
import { LightingConfig } from '../types';
import { soundFX } from '../utils/sound';
import { triggerHtmlDownload } from '../utils/exportHtml';

interface NavbarProps {
  lighting: LightingConfig;
  setLighting: React.Dispatch<React.SetStateAction<LightingConfig>>;
}

export const Navbar: React.FC<NavbarProps> = ({ lighting, setLighting }) => {
  return (
    <header className="fixed top-0 left-0 right-0 z-40 px-4 py-5 md:px-12">
      <div className="max-w-7xl mx-auto rounded-full bg-white/5 backdrop-blur-3xl border border-white/20 px-6 py-3 flex items-center justify-between shadow-2xl shadow-pink-500/10">
        {/* Brand Logo */}
        <a href="#hero" className="flex items-center gap-3 group">
          <div className="w-8 h-8 bg-gradient-to-tr from-pink-500 to-cyan-400 rounded-lg transform rotate-45 shadow-lg shadow-pink-500/30 group-hover:rotate-90 transition-transform duration-500 flex items-center justify-center">
            <div className="w-3 h-3 bg-[#08081a] rounded-sm transform -rotate-45" />
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-base tracking-tight text-white flex items-center gap-1.5">
              GLOSS<span className="text-pink-400">.3D</span>
            </span>
            <span className="text-[9px] font-mono tracking-widest text-white/50 uppercase">FROSTED RENDER ENGINE</span>
          </div>
        </a>

        {/* Center Nav Links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-white/70">
          <a href="#hero" className="hover:text-white transition-colors flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-pink-400" />
            Pyramid
          </a>
          <a href="#diamond-story" className="hover:text-white transition-colors flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-purple-400" />
            Diamond
          </a>
          <a href="#video-lab" className="hover:text-white transition-colors flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-cyan-400" />
            Media Lab
          </a>
          <a href="#showcase" className="hover:text-white transition-colors flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-pink-400" />
            3D Studio
          </a>
        </nav>

        {/* Right Action Cluster */}
        <div className="flex items-center gap-3">
          {/* Sound Drone Toggle */}
          <button
            onClick={() => {
              const active = soundFX.toggleAmbientDrone();
              setLighting(prev => ({ ...prev, enableSound: active }));
            }}
            className={`p-2.5 rounded-full border text-xs transition-all flex items-center justify-center ${
              lighting.enableSound
                ? 'bg-pink-500/20 border-pink-400 text-pink-300 shadow-lg shadow-pink-500/20'
                : 'bg-white/5 border-white/20 text-white/70 hover:text-white hover:bg-white/10'
            }`}
            title="Toggle Ambient Cyber Soundscape"
          >
            {lighting.enableSound ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Download HTML Button */}
          <button
            onClick={() => {
              soundFX.playClick();
              triggerHtmlDownload({
                primary: lighting.pointLightColor,
                secondary: lighting.ambientColor,
                highlight: lighting.cursorLightColor
              });
            }}
            className="bg-gradient-to-r from-pink-600 via-purple-600 to-cyan-500 hover:from-pink-500 hover:to-cyan-400 text-white font-bold text-xs px-6 py-2.5 rounded-full backdrop-blur-md border border-white/20 transition-all shadow-xl shadow-pink-500/25 flex items-center gap-2 hover:scale-105 active:scale-95"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download HTML</span>
          </button>
        </div>
      </div>
    </header>
  );
};


