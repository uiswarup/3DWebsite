import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { Play, Pause, Upload, RotateCcw, Sliders, Sparkles, Volume2, VolumeX, Eye } from 'lucide-react';
import { VideoConfig, LightingConfig } from '../types';
import { soundFX } from '../utils/sound';

interface VideoHeroCardProps {
  videoConfig: VideoConfig;
  setVideoConfig: React.Dispatch<React.SetStateAction<VideoConfig>>;
  lighting: LightingConfig;
  mousePos: { x: number; y: number };
  onVideoColorSample?: (color: string) => void;
}

export const VideoHeroCard: React.FC<VideoHeroCardProps> = ({
  videoConfig,
  setVideoConfig,
  lighting,
  mousePos,
  onVideoColorSample
}) => {
  const [showFilters, setShowFilters] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [customVideoFileUrl, setCustomVideoFileUrl] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  // Compute 3D Holographic Tilt based on Mouse Proximity
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  useEffect(() => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const dx = (mousePos.x * window.innerWidth - centerX) / (window.innerWidth / 2);
    const dy = (mousePos.y * window.innerHeight - centerY) / (window.innerHeight / 2);

    setTilt({
      rx: -dy * 12,
      ry: dx * 12
    });
  }, [mousePos]);

  // Synthetic 3D Cyber Face Canvas Loop (Fallback video when no custom video file loaded)
  useEffect(() => {
    if (customVideoFileUrl) return; // Use real video element if uploaded

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let angle = 0;

    const renderSyntheticCyberVideo = () => {
      animId = requestAnimationFrame(renderSyntheticCyberVideo);
      if (!videoConfig.isPlaying) return;

      angle += 0.015 * videoConfig.playbackRate;

      const w = canvas.width;
      const h = canvas.height;

      // Dark glossy background
      ctx.fillStyle = '#05030a';
      ctx.fillRect(0, 0, w, h);

      // Subtle cyber grid
      ctx.strokeStyle = 'rgba(139, 92, 246, 0.08)';
      ctx.lineWidth = 1;
      const gridSize = 30;
      for (let x = 0; x < w; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      const centerX = w / 2;
      const centerY = h / 2 - 10;
      const radius = 120;

      // Draw 3D wireframe head geometry (Matching KlingAI wireframe head from uploaded video)
      ctx.save();
      ctx.translate(centerX, centerY);

      // Neon aura behind head
      const glowGrad = ctx.createRadialGradient(0, 0, 10, 0, 0, radius * 1.8);
      glowGrad.addColorStop(0, 'rgba(168, 85, 247, 0.35)');
      glowGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.2)');
      glowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 1.8, 0, Math.PI * 2);
      ctx.fill();

      // Render 3D wireframe sphere + face profile points
      const rows = 28;
      const cols = 32;

      // Primary Wireframe Lines
      for (let r = 0; r < rows; r++) {
        const phi = (r / rows) * Math.PI;
        ctx.beginPath();

        let sampledColor = '#a855f7';

        for (let c = 0; c <= cols; c++) {
          const theta = (c / cols) * Math.PI * 2 + angle;

          // Head deformation formula
          let rx = radius * 0.85;
          let ry = radius * 1.1;
          let rz = radius * 0.9;

          // Chin & forehead shape
          const yPos = ry * Math.cos(phi);
          if (yPos > radius * 0.4) rx *= 0.9;
          if (yPos < -radius * 0.2) rx *= 0.75;

          const px = rx * Math.sin(phi) * Math.sin(theta);
          const py = yPos;
          const pz = rz * Math.sin(phi) * Math.cos(theta);

          // 3D Perspective Projection
          const scale = 300 / (300 + pz);
          const x2d = px * scale;
          const y2d = py * scale;

          if (c === 0) ctx.moveTo(x2d, y2d);
          else ctx.lineTo(x2d, y2d);

          // Render glowing vertex nodes on front points
          if (pz > 0 && (r + c) % 3 === 0) {
            ctx.fillStyle = c % 2 === 0 ? '#38bdf8' : '#ec4899';
            ctx.shadowColor = '#c084fc';
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.arc(x2d, y2d, 1.8 * scale, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
          }
        }

        // Gradient line color matching user video (purple to neon blue/cyan)
        const lineGrad = ctx.createLinearGradient(-radius, -radius, radius, radius);
        lineGrad.addColorStop(0, '#c084fc');
        lineGrad.addColorStop(0.5, '#ec4899');
        lineGrad.addColorStop(1, '#38bdf8');

        ctx.strokeStyle = lineGrad;
        ctx.lineWidth = 1.2;
        ctx.stroke();

        if (r === Math.floor(rows / 2) && onVideoColorSample) {
          sampledColor = '#c084fc';
          onVideoColorSample(sampledColor);
        }
      }

      ctx.restore();

      // KlingAI / Cyber Vis Watermark Pill
      ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
      ctx.fillRect(w - 110, h - 35, 95, 25);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.strokeRect(w - 110, h - 35, 95, 25);

      ctx.fillStyle = '#f8fafc';
      ctx.font = '10px Inter, sans-serif';
      ctx.fillText('AURA 3D VIS', w - 100, h - 18);
    };

    renderSyntheticCyberVideo();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [customVideoFileUrl, videoConfig.isPlaying, videoConfig.playbackRate]);

  // File Upload Handler for Custom Videos
  const handleFileUpload = (file: File) => {
    if (!file.type.startsWith('video/')) {
      alert('Please upload a valid video file (MP4, WebM, MOV).');
      return;
    }
    const url = URL.createObjectURL(file);
    setCustomVideoFileUrl(url);
    setVideoConfig(prev => ({ ...prev, isCustomUrl: true, sourceUrl: url, isPlaying: true }));
    soundFX.playClick();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  return (
    <motion.div
      ref={cardRef}
      style={{
        transform: `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        transition: 'transform 0.12s ease-out'
      }}
      onDragOver={e => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
      className={`relative w-full rounded-3xl p-1 bg-gradient-to-b from-white/20 via-purple-500/10 to-cyan-500/20 backdrop-blur-2xl shadow-2xl transition-all duration-300 group ${
        dragOver ? 'ring-4 ring-cyan-400' : ''
      }`}
    >
      {/* Dynamic Specular Edge Glow */}
      <div
        className="absolute -inset-0.5 rounded-3xl opacity-75 blur-xl transition-opacity duration-500 group-hover:opacity-100 -z-10 pointer-events-none"
        style={{
          background: `radial-gradient(circle at ${mousePos.x * 100}% ${mousePos.y * 100}%, ${lighting.pointLightColor}, ${lighting.ambientColor}, transparent 70%)`
        }}
      />

      {/* Main Glass Card Shell */}
      <div className="relative overflow-hidden rounded-[22px] bg-[#0c0c24]/85 backdrop-blur-3xl border border-white/20 p-4 md:p-6 shadow-2xl">
        {/* Card Header Toolbar */}
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/10 text-xs text-white/80">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-pink-500 animate-pulse" />
            <span className="font-bold text-white tracking-wide uppercase">
              {customVideoFileUrl ? 'Custom Video Source' : '3D Cyber AI Neural Video'}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-pink-300 border border-white/20 text-[10px] font-bold">
              60 FPS FROSTED
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setShowFilters(!showFilters);
                soundFX.playClick();
              }}
              className={`px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-all text-xs font-semibold border ${
                showFilters
                  ? 'bg-pink-500/20 border-pink-400 text-pink-300 shadow-lg shadow-pink-500/20'
                  : 'bg-white/5 border-white/15 hover:bg-white/10 text-white/80'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              FX Matrix
            </button>

            <label className="px-3 py-1.5 rounded-xl flex items-center gap-1.5 bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 border border-white/20 text-white text-xs font-bold cursor-pointer transition-all shadow-lg shadow-pink-500/20">
              <Upload className="w-3.5 h-3.5" />
              Upload Video
              <input
                type="file"
                accept="video/*"
                className="hidden"
                onChange={e => e.target.files?.[0] && handleFileUpload(e.target.files[0])}
              />
            </label>
          </div>
        </div>

        {/* Video Display Viewport */}
        <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black border border-white/10 flex items-center justify-center group/video">
          {customVideoFileUrl ? (
            <video
              ref={videoRef}
              src={customVideoFileUrl}
              autoPlay
              loop={videoConfig.isLooping}
              muted={videoConfig.isMuted}
              playbackRate={videoConfig.playbackRate}
              className="w-full h-full object-cover transition-all duration-300"
              style={{
                filter: `brightness(${videoConfig.brightness}%) contrast(${videoConfig.contrast}%) hue-rotate(${videoConfig.hueRotate}deg) drop-shadow(0 0 ${videoConfig.glowAmount}px ${lighting.pointLightColor})`
              }}
            />
          ) : (
            <canvas
              ref={canvasRef}
              width={640}
              height={360}
              className="w-full h-full object-cover transition-all duration-300"
              style={{
                filter: `brightness(${videoConfig.brightness}%) contrast(${videoConfig.contrast}%) hue-rotate(${videoConfig.hueRotate}deg) drop-shadow(0 0 ${videoConfig.glowAmount}px ${lighting.pointLightColor})`
              }}
            />
          )}

          {/* Glossy Reflection Sweep across Video */}
          <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/5 to-white/0 opacity-40 pointer-events-none group-hover/video:opacity-70 transition-opacity" />

          {/* On-Video Floating Controls overlay */}
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between p-2.5 rounded-xl bg-slate-900/80 backdrop-blur-md border border-white/10 opacity-90 group-hover/video:opacity-100 transition-opacity">
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setVideoConfig(prev => ({ ...prev, isPlaying: !prev.isPlaying }));
                  if (videoRef.current) {
                    if (videoConfig.isPlaying) videoRef.current.pause();
                    else videoRef.current.play();
                  }
                  soundFX.playClick();
                }}
                className="p-2 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/40 text-cyan-300 border border-cyan-400/30 transition-all"
              >
                {videoConfig.isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>

              <button
                onClick={() => {
                  setVideoConfig(prev => ({ ...prev, isMuted: !prev.isMuted }));
                  soundFX.playClick();
                }}
                className="p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-white/10 transition-all"
              >
                {videoConfig.isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>

              <div className="text-xs text-slate-300 flex items-center gap-2 ml-2">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-spin" />
                <span>Glossy Specular Ray On</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[11px] text-slate-400">Speed:</span>
              {[0.5, 1.0, 1.5, 2.0].map(speed => (
                <button
                  key={speed}
                  onClick={() => {
                    setVideoConfig(prev => ({ ...prev, playbackRate: speed }));
                    if (videoRef.current) videoRef.current.playbackRate = speed;
                    soundFX.playClick();
                  }}
                  className={`px-2 py-0.5 rounded text-[11px] font-mono transition-all ${
                    videoConfig.playbackRate === speed
                      ? 'bg-purple-500 text-white font-bold'
                      : 'bg-slate-800/80 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {speed}x
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Video FX Adjuster Drawer */}
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 pt-4 border-t border-white/10 grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-900/60 p-4 rounded-xl text-xs text-slate-300"
          >
            <div>
              <label className="block mb-1 text-slate-400">Brightness ({videoConfig.brightness}%)</label>
              <input
                type="range"
                min={50}
                max={150}
                value={videoConfig.brightness}
                onChange={e =>
                  setVideoConfig(prev => ({ ...prev, brightness: Number(e.target.value) }))
                }
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>

            <div>
              <label className="block mb-1 text-slate-400">Contrast ({videoConfig.contrast}%)</label>
              <input
                type="range"
                min={50}
                max={200}
                value={videoConfig.contrast}
                onChange={e =>
                  setVideoConfig(prev => ({ ...prev, contrast: Number(e.target.value) }))
                }
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>

            <div>
              <label className="block mb-1 text-slate-400">Hue Shift ({videoConfig.hueRotate}°)</label>
              <input
                type="range"
                min={0}
                max={360}
                value={videoConfig.hueRotate}
                onChange={e =>
                  setVideoConfig(prev => ({ ...prev, hueRotate: Number(e.target.value) }))
                }
                className="w-full accent-purple-400 cursor-pointer"
              />
            </div>

            <div>
              <label className="block mb-1 text-slate-400">Glow Aura ({videoConfig.glowAmount}px)</label>
              <input
                type="range"
                min={0}
                max={40}
                value={videoConfig.glowAmount}
                onChange={e =>
                  setVideoConfig(prev => ({ ...prev, glowAmount: Number(e.target.value) }))
                }
                className="w-full accent-purple-400 cursor-pointer"
              />
            </div>
          </motion.div>
        )}

        {/* Drag & Drop Hint Footer */}
        <div className="mt-3 text-center text-[11px] text-slate-400 flex items-center justify-center gap-2">
          <Eye className="w-3.5 h-3.5 text-cyan-400" />
          <span>Tip: Hover card to tilt 3D perspective or drop any MP4 video directly onto this card</span>
        </div>
      </div>
    </motion.div>
  );
};
