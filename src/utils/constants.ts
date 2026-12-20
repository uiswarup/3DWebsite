import { LightingPreset } from '../types';

export const LIGHTING_PRESETS: LightingPreset[] = [
  {
    id: 'cyber-violet',
    name: 'Cyber Violet',
    ambientColor: '#8b5cf6',
    pointLightColor: '#ec4899',
    cursorLightColor: '#c084fc',
    wireColor: '#a855f7',
    accentColor: '#38bdf8',
    description: 'Neon magenta and deep violet glow with vibrant specular highlights.'
  },
  {
    id: 'hyper-cyan',
    name: 'Hyper Cyan',
    ambientColor: '#06b6d4',
    pointLightColor: '#3b82f6',
    cursorLightColor: '#67e8f9',
    wireColor: '#22d3ee',
    accentColor: '#818cf8',
    description: 'Electric azure refraction with cool blue holographic rays.'
  },
  {
    id: 'liquid-gold',
    name: 'Liquid Gold',
    ambientColor: '#f59e0b',
    pointLightColor: '#ef4444',
    cursorLightColor: '#fde047',
    wireColor: '#eab308',
    accentColor: '#f97316',
    description: 'Metallic champagne gold reflections with warm solar flares.'
  },
  {
    id: 'prism-diamond',
    name: 'Prism Diamond',
    ambientColor: '#e2e8f0',
    pointLightColor: '#a855f7',
    cursorLightColor: '#ffffff',
    wireColor: '#f8fafc',
    accentColor: '#38bdf8',
    description: 'Ultra-glossy platinum glass with full-spectrum chromatic dispersion.'
  },
  {
    id: 'obsidian-emerald',
    name: 'Obsidian Emerald',
    ambientColor: '#10b981',
    pointLightColor: '#06b6d4',
    cursorLightColor: '#6ee7b7',
    wireColor: '#34d399',
    accentColor: '#a7f3d0',
    description: 'Deep emerald crystal lattice with matrix neon highlights.'
  }
];

export const FEATURE_CARDS = [
  {
    id: 'fluid-motion',
    title: 'Fluid Scroll Engine',
    subtitle: 'Smooth 60FPS Reactive Motion',
    description: 'Physics-based scroll inertia paired with smooth element depth transforms and responsive velocity tracking.',
    icon: 'Waves',
    badge: '3D Parallax'
  },
  {
    id: 'gloss-specular',
    title: 'Gloss Specular Shader',
    subtitle: 'Real-time Ray-traced Reflections',
    description: 'Multi-layered specular highlights that calculate cursor proximity and light angle across glass surfaces.',
    icon: 'Sparkles',
    badge: 'Real-Time FX'
  },
  {
    id: 'wireframe-head',
    title: 'AI Neural Mesh',
    subtitle: '3D Cybernetic Face Lattice',
    description: 'Procedural 3D vertex mesh rendered live in Three.js with dynamic particle density and wave audio sync.',
    icon: 'Cpu',
    badge: 'Interactive WebGL'
  },
  {
    id: 'light-beam',
    title: 'Interactive Light Rays',
    subtitle: 'Dynamic Spotlight Tracking',
    description: 'Volumetric light source tracking your cursor with live chromatic aberration and glass refraction.',
    icon: 'Sun',
    badge: 'Lighting FX'
  }
];

export const GLOSSY_METRICS = [
  { value: '60 FPS', label: 'WebGL Render Speed', change: '+12% optimized' },
  { value: '0.2ms', label: 'Lighting Latency', change: 'Hardware accelerated' },
  { value: '100%', label: 'Fluid Motion Precision', change: 'Physics calibrated' },
  { value: '4K Native', label: 'Specular Resolution', change: 'Ultra glossy glass' }
];
