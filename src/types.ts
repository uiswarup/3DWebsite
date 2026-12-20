export interface LightingConfig {
  presetName: string;
  ambientColor: string;
  pointLightColor: string;
  cursorLightColor: string;
  intensity: number;
  specularGloss: number;
  beamAngle: number;
  bloomGlow: number;
  enableCursorBeam: boolean;
  enableAmbientPulse: boolean;
  enableSound: boolean;
}

export interface VideoConfig {
  sourceUrl: string;
  isCustomUrl: boolean;
  playbackRate: number;
  brightness: number;
  contrast: number;
  hueRotate: number;
  glowAmount: number;
  isPlaying: boolean;
  isMuted: boolean;
  syncBackgroundLight: boolean;
}

export interface Wireframe3DConfig {
  particleCount: number;
  wireColor: string;
  accentColor: string;
  rotateSpeed: number;
  wireframeStyle: 'dense' | 'particles' | 'holographic' | 'lattice';
  waveDistortion: number;
  zoom: number;
}

export interface LightingPreset {
  id: string;
  name: string;
  ambientColor: string;
  pointLightColor: string;
  cursorLightColor: string;
  wireColor: string;
  accentColor: string;
  description: string;
}
