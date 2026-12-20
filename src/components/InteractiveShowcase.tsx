import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles, Layers, Sliders, Sun, Shield, Eye, RefreshCw } from 'lucide-react';
import { ThreeWireframeHead } from './ThreeWireframeHead';
import { LightingConfig, Wireframe3DConfig } from '../types';
import { soundFX } from '../utils/sound';

interface InteractiveShowcaseProps {
  lighting: LightingConfig;
  setLighting: React.Dispatch<React.SetStateAction<LightingConfig>>;
  wireframeConfig: Wireframe3DConfig;
  setWireframeConfig: React.Dispatch<React.SetStateAction<Wireframe3DConfig>>;
  mousePos: { x: number; y: number };
  scrollY: number;
}

export const InteractiveShowcase: React.FC<InteractiveShowcaseProps> = ({
  lighting,
  setLighting,
  wireframeConfig,
  setWireframeConfig,
  mousePos,
  scrollY
}) => {
  const [activeMaterial, setActiveMaterial] = useState<'holographic' | 'chrome' | 'glass' | 'emerald'>('holographic');

  const handleMaterialChange = (mat: 'holographic' | 'chrome' | 'glass' | 'emerald') => {
    setActiveMaterial(mat);
    soundFX.playPresetChange();

    if (mat === 'holographic') {
      setWireframeConfig(prev => ({ ...prev, wireColor: '#a855f7', accentColor: '#38bdf8' }));
      setLighting(prev => ({ ...prev, pointLightColor: '#ec4899', cursorLightColor: '#67e8f9' }));
    } else if (mat === 'chrome') {
      setWireframeConfig(prev => ({ ...prev, wireColor: '#f8fafc', accentColor: '#94a3b8' }));
      setLighting(prev => ({ ...prev, pointLightColor: '#e2e8f0', cursorLightColor: '#ffffff' }));
    } else if (mat === 'glass') {
      setWireframeConfig(prev => ({ ...prev, wireColor: '#38bdf8', accentColor: '#0284c7' }));
      setLighting(prev => ({ ...prev, pointLightColor: '#38bdf8', cursorLightColor: '#bae6fd' }));
    } else if (mat === 'emerald') {
      setWireframeConfig(prev => ({ ...prev, wireColor: '#34d399', accentColor: '#059669' }));
      setLighting(prev => ({ ...prev, pointLightColor: '#10b981', cursorLightColor: '#a7f3d0' }));
    }
  };

  return (
    <section id="showcase" className="relative py-24 px-4 md:px-8 max-w-7xl mx-auto">
      {/* Section Header */}
      <div className="text-center max-w-3xl mx-auto mb-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 text-xs font-semibold uppercase tracking-wider mb-4"
        >
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          Interactive 3D Studio
        </motion.div>

        <h2 className="text-3xl md:text-5xl font-black text-white tracking-tight">
          Specular Lighting & <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-300">3D Neural Mesh</span>
        </h2>
        <p className="mt-4 text-sm md:text-base text-slate-300">
          Rotate the glowing 3D wireframe face in real-time, tweak specular light ray parameters, and test hardware-accelerated WebGL materials.
        </p>
      </div>

      {/* Main Interactive Studio Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left: 3D WebGL Canvas Viewport */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="lg:col-span-7 h-[480px] md:h-[540px] rounded-3xl bg-slate-950/90 border border-white/15 p-2 relative overflow-hidden shadow-2xl shadow-purple-950/50 group"
        >
          {/* Ambient Lighting Backing */}
          <div
            className="absolute -inset-10 opacity-40 blur-3xl transition-all duration-700 pointer-events-none"
            style={{
              background: `radial-gradient(circle at 50% 50%, ${lighting.pointLightColor}, ${lighting.ambientColor}, transparent 70%)`
            }}
          />

          {/* Render Three.js 3D Wireframe Face */}
          <ThreeWireframeHead
            config={wireframeConfig}
            lighting={lighting}
            mousePos={mousePos}
            scrollY={scrollY}
          />

          {/* Floating Material Selector Badge */}
          <div className="absolute top-4 left-4 p-2 rounded-2xl bg-slate-900/80 backdrop-blur-md border border-white/10 flex items-center gap-1.5 text-xs text-slate-300">
            <span className="text-[11px] font-medium text-slate-400 px-2">Material:</span>
            {[
              { id: 'holographic', label: 'Holo' },
              { id: 'glass', label: 'Glass' },
              { id: 'chrome', label: 'Chrome' },
              { id: 'emerald', label: 'Emerald' }
            ].map(m => (
              <button
                key={m.id}
                onClick={() => handleMaterialChange(m.id as any)}
                className={`px-2.5 py-1 rounded-xl text-xs font-semibold transition-all ${
                  activeMaterial === m.id
                    ? 'bg-purple-600 text-white shadow-lg'
                    : 'bg-slate-800/60 text-slate-400 hover:text-white'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Right: Studio Control Panel */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="lg:col-span-5 rounded-3xl bg-slate-950/80 backdrop-blur-2xl border border-white/15 p-6 md:p-8 space-y-6 text-slate-200"
        >
          <div className="flex items-center gap-2 pb-4 border-b border-white/10">
            <Sliders className="w-5 h-5 text-cyan-400" />
            <h3 className="font-bold text-lg text-white">Live Specular Inspector</h3>
          </div>

          <div className="space-y-5 text-xs">
            {/* Control 1: Point Light Intensity */}
            <div>
              <div className="flex justify-between mb-2 font-medium">
                <span className="text-slate-300">Ray Intensity ({lighting.intensity.toFixed(1)}x)</span>
                <span className="text-cyan-400 font-mono">SPECULAR</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={4.0}
                step={0.1}
                value={lighting.intensity}
                onChange={e =>
                  setLighting(prev => ({ ...prev, intensity: Number(e.target.value) }))
                }
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>

            {/* Control 2: Wireframe Point Accent */}
            <div>
              <div className="flex justify-between mb-2 font-medium">
                <span className="text-slate-300">Vertex Node Glow Color</span>
                <span className="font-mono text-purple-300">{wireframeConfig.accentColor}</span>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={wireframeConfig.accentColor}
                  onChange={e =>
                    setWireframeConfig(prev => ({ ...prev, accentColor: e.target.value }))
                  }
                  className="w-10 h-10 rounded-xl border-none bg-transparent cursor-pointer"
                />
                <p className="text-[11px] text-slate-400">
                  Calculates real-time vertex position glowing nodes across 3D head face contours.
                </p>
              </div>
            </div>

            {/* Control 3: Preset Quick Switch */}
            <div className="pt-2">
              <label className="block mb-2 font-semibold text-slate-300">Quick Palette Preset</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => handleMaterialChange('holographic')}
                  className="p-2.5 rounded-xl bg-purple-500/20 border border-purple-400/40 text-purple-200 text-left font-medium hover:bg-purple-500/30 transition-all flex items-center justify-between"
                >
                  <span>Cyber Violet</span>
                  <span className="w-2 h-2 rounded-full bg-purple-400" />
                </button>
                <button
                  onClick={() => handleMaterialChange('glass')}
                  className="p-2.5 rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 text-left font-medium hover:bg-cyan-500/30 transition-all flex items-center justify-between"
                >
                  <span>Neon Cyan</span>
                  <span className="w-2 h-2 rounded-full bg-cyan-400" />
                </button>
              </div>
            </div>

            {/* Features list */}
            <div className="pt-4 border-t border-white/10 space-y-2.5 text-slate-400 text-[11px]">
              <div className="flex items-center gap-2">
                <Shield className="w-3.5 h-3.5 text-cyan-400" />
                <span>Zero-latency WebGL buffer rendering</span>
              </div>
              <div className="flex items-center gap-2">
                <Sun className="w-3.5 h-3.5 text-amber-400" />
                <span>Dynamic cursor spotlight beam tracking</span>
              </div>
              <div className="flex items-center gap-2">
                <Eye className="w-3.5 h-3.5 text-pink-400" />
                <span>Synchronized video & 3D canvas color sampling</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
