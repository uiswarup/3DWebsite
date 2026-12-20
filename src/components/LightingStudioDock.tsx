import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sun, Palette, Sliders, Volume2, VolumeX, Sparkles, Zap, ChevronUp, ChevronDown, RefreshCw } from 'lucide-react';
import { LightingConfig, LightingPreset, Wireframe3DConfig } from '../types';
import { LIGHTING_PRESETS } from '../utils/constants';
import { soundFX } from '../utils/sound';

interface LightingStudioDockProps {
  lighting: LightingConfig;
  setLighting: React.Dispatch<React.SetStateAction<LightingConfig>>;
  wireframeConfig: Wireframe3DConfig;
  setWireframeConfig: React.Dispatch<React.SetStateAction<Wireframe3DConfig>>;
}

export const LightingStudioDock: React.FC<LightingStudioDockProps> = ({
  lighting,
  setLighting,
  wireframeConfig,
  setWireframeConfig
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'presets' | 'lighting' | 'wireframe'>('presets');

  const applyPreset = (preset: LightingPreset) => {
    setLighting(prev => ({
      ...prev,
      presetName: preset.name,
      ambientColor: preset.ambientColor,
      pointLightColor: preset.pointLightColor,
      cursorLightColor: preset.cursorLightColor
    }));
    setWireframeConfig(prev => ({
      ...prev,
      wireColor: preset.wireColor,
      accentColor: preset.accentColor
    }));
    soundFX.playPresetChange();
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end pointer-events-auto">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="mb-3 w-80 md:w-96 rounded-2xl bg-slate-950/90 backdrop-blur-2xl border border-white/15 p-5 shadow-2xl shadow-purple-950/50 text-slate-200"
          >
            {/* Control Dock Title */}
            <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
                <span className="font-semibold text-sm tracking-wide bg-clip-text text-transparent bg-gradient-to-r from-cyan-300 via-purple-300 to-pink-300">
                  Interactive Lighting Studio
                </span>
              </div>
              <button
                onClick={() => {
                  setIsOpen(false);
                  soundFX.playClick();
                }}
                className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>

            {/* Dock Tabs */}
            <div className="grid grid-cols-3 gap-1 p-1 bg-slate-900/80 rounded-xl mb-4 text-xs font-medium border border-white/5">
              <button
                onClick={() => {
                  setActiveTab('presets');
                  soundFX.playClick();
                }}
                className={`py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                  activeTab === 'presets'
                    ? 'bg-purple-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Palette className="w-3.5 h-3.5" />
                Moods
              </button>
              <button
                onClick={() => {
                  setActiveTab('lighting');
                  soundFX.playClick();
                }}
                className={`py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                  activeTab === 'lighting'
                    ? 'bg-purple-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                Light Rays
              </button>
              <button
                onClick={() => {
                  setActiveTab('wireframe');
                  soundFX.playClick();
                }}
                className={`py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                  activeTab === 'wireframe'
                    ? 'bg-purple-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Sliders className="w-3.5 h-3.5" />
                3D Mesh
              </button>
            </div>

            {/* TAB 1: PRESETS */}
            {activeTab === 'presets' && (
              <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1 custom-scrollbar">
                {LIGHTING_PRESETS.map(preset => (
                  <div
                    key={preset.id}
                    onClick={() => applyPreset(preset)}
                    className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                      lighting.presetName === preset.name
                        ? 'bg-purple-500/20 border-purple-400 shadow-lg shadow-purple-500/20'
                        : 'bg-slate-900/50 border-white/5 hover:border-white/20 hover:bg-slate-900/80'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-xs text-white">{preset.name}</span>
                        {lighting.presetName === preset.name && (
                          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">{preset.description}</p>
                    </div>

                    <div className="flex items-center gap-1.5 pl-2">
                      <span
                        className="w-4 h-4 rounded-full border border-white/20 shadow-sm"
                        style={{ backgroundColor: preset.ambientColor }}
                      />
                      <span
                        className="w-4 h-4 rounded-full border border-white/20 shadow-sm"
                        style={{ backgroundColor: preset.pointLightColor }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TAB 2: LIGHT RAYS */}
            {activeTab === 'lighting' && (
              <div className="space-y-4 text-xs">
                <div>
                  <div className="flex justify-between mb-1 text-slate-300">
                    <span>Point Light Color</span>
                    <span className="font-mono">{lighting.pointLightColor}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={lighting.pointLightColor}
                      onChange={e =>
                        setLighting(prev => ({ ...prev, pointLightColor: e.target.value }))
                      }
                      className="w-8 h-8 rounded border-none bg-transparent cursor-pointer"
                    />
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
                </div>

                <div>
                  <div className="flex justify-between mb-1 text-slate-300">
                    <span>Cursor Beam Color</span>
                    <span className="font-mono">{lighting.cursorLightColor}</span>
                  </div>
                  <input
                    type="color"
                    value={lighting.cursorLightColor}
                    onChange={e =>
                      setLighting(prev => ({ ...prev, cursorLightColor: e.target.value }))
                    }
                    className="w-full h-7 rounded border-none bg-transparent cursor-pointer"
                  />
                </div>

                <div className="pt-2 border-t border-white/10 space-y-2">
                  <label className="flex items-center justify-between text-slate-300 cursor-pointer">
                    <span>Cursor Spotlight Beam</span>
                    <input
                      type="checkbox"
                      checked={lighting.enableCursorBeam}
                      onChange={e => {
                        setLighting(prev => ({ ...prev, enableCursorBeam: e.target.checked }));
                        soundFX.playClick();
                      }}
                      className="accent-purple-500 w-4 h-4 rounded"
                    />
                  </label>

                  <label className="flex items-center justify-between text-slate-300 cursor-pointer">
                    <span>Ambient Light Pulse</span>
                    <input
                      type="checkbox"
                      checked={lighting.enableAmbientPulse}
                      onChange={e => {
                        setLighting(prev => ({ ...prev, enableAmbientPulse: e.target.checked }));
                        soundFX.playClick();
                      }}
                      className="accent-purple-500 w-4 h-4 rounded"
                    />
                  </label>
                </div>
              </div>
            )}

            {/* TAB 3: 3D MESH */}
            {activeTab === 'wireframe' && (
              <div className="space-y-4 text-xs">
                <div>
                  <div className="flex justify-between mb-1 text-slate-300">
                    <span>Mesh Wireframe Color</span>
                    <span className="font-mono">{wireframeConfig.wireColor}</span>
                  </div>
                  <input
                    type="color"
                    value={wireframeConfig.wireColor}
                    onChange={e =>
                      setWireframeConfig(prev => ({ ...prev, wireColor: e.target.value }))
                    }
                    className="w-full h-7 rounded border-none bg-transparent cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between mb-1 text-slate-300">
                    <span>Particle Node Color</span>
                    <span className="font-mono">{wireframeConfig.accentColor}</span>
                  </div>
                  <input
                    type="color"
                    value={wireframeConfig.accentColor}
                    onChange={e =>
                      setWireframeConfig(prev => ({ ...prev, accentColor: e.target.value }))
                    }
                    className="w-full h-7 rounded border-none bg-transparent cursor-pointer"
                  />
                </div>

                <button
                  onClick={() => {
                    // Quick randomize colors
                    const randomHue1 = Math.floor(Math.random() * 360);
                    const randomHue2 = (randomHue1 + 180) % 360;
                    setWireframeConfig(prev => ({
                      ...prev,
                      wireColor: `hsl(${randomHue1}, 90%, 65%)`,
                      accentColor: `hsl(${randomHue2}, 90%, 65%)`
                    }));
                    soundFX.playPresetChange();
                  }}
                  className="w-full py-2 rounded-xl bg-purple-600/30 hover:bg-purple-600/50 border border-purple-400/30 text-purple-200 font-medium flex items-center justify-center gap-2 transition-all"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Randomize Cyber Palette
                </button>
              </div>
            )}

            {/* Quick Sound Drone Controller */}
            <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
              <span className="flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                Cyber Ambient Drone
              </span>
              <button
                onClick={() => {
                  const active = soundFX.toggleAmbientDrone();
                  setLighting(prev => ({ ...prev, enableSound: active }));
                }}
                className={`px-2.5 py-1 rounded-lg border text-[11px] flex items-center gap-1 font-medium transition-all ${
                  lighting.enableSound
                    ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                    : 'bg-slate-800 border-white/10 text-slate-400 hover:text-white'
                }`}
              >
                {lighting.enableSound ? <Volume2 className="w-3 h-3" /> : <VolumeX className="w-3 h-3" />}
                {lighting.enableSound ? 'ON' : 'OFF'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toggle Button */}
      <button
        onClick={() => {
          setIsOpen(!isOpen);
          soundFX.playClick();
        }}
        className="px-4 py-3 rounded-2xl bg-gradient-to-r from-purple-600 via-pink-600 to-cyan-500 hover:from-purple-500 hover:to-cyan-400 text-white font-semibold text-xs shadow-2xl shadow-purple-600/50 flex items-center gap-2.5 border border-white/20 hover:scale-105 active:scale-95 transition-all group"
      >
        <Sparkles className="w-4 h-4 text-white group-hover:rotate-180 transition-transform duration-500" />
        <span>3D Lighting Studio</span>
        {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
      </button>
    </div>
  );
};
