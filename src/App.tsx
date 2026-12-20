import React, { useState, useEffect, useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import { Sparkles, ArrowRight, Sun, Layers, Download, ChevronDown, Palette, Gem } from 'lucide-react';
import { LightingConfig, VideoConfig, Wireframe3DConfig } from './types';
import { LIGHTING_PRESETS, FEATURE_CARDS, GLOSSY_METRICS } from './utils/constants';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { VideoHeroCard } from './components/VideoHeroCard';
import { GlossyCard } from './components/GlossyCard';
import { InteractiveShowcase } from './components/InteractiveShowcase';
import { LightingStudioDock } from './components/LightingStudioDock';
import { ThemeDiamond } from './components/ThemeDiamond';
import { soundFX } from './utils/sound';
import { triggerHtmlDownload } from './utils/exportHtml';

const SMOOTH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function App() {
  const [mousePos, setMousePos] = useState({ x: 0.5, y: 0.5 });
  const [scrollY, setScrollY] = useState(0);

  const heroRef = useRef<HTMLElement>(null);
  const storyRef = useRef<HTMLElement>(null);
  const videoLabRef = useRef<HTMLElement>(null);

  // Global scroll progress bar
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });

  // Section-specific scroll parallax offsets
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroTextY = useTransform(heroProgress, [0, 1], [0, -70]);
  const heroTextOpacity = useTransform(heroProgress, [0, 0.85], [1, 0.25]);

  const { scrollYProgress: storyProgress } = useScroll({
    target: storyRef,
    offset: ['start end', 'end start'],
  });
  const storyContentY = useTransform(storyProgress, [0, 0.5, 1], [65, 0, -55]);

  const { scrollYProgress: videoProgress } = useScroll({
    target: videoLabRef,
    offset: ['start end', 'end start'],
  });
  const videoCardY = useTransform(videoProgress, [0, 0.5, 1], [55, 0, -45]);

  // Core Lighting State
  const [lighting, setLighting] = useState<LightingConfig>({
    presetName: LIGHTING_PRESETS[0].name,
    ambientColor: LIGHTING_PRESETS[0].ambientColor,
    pointLightColor: LIGHTING_PRESETS[0].pointLightColor,
    cursorLightColor: LIGHTING_PRESETS[0].cursorLightColor,
    intensity: 2.2,
    specularGloss: 0.85,
    beamAngle: 45,
    bloomGlow: 25,
    enableCursorBeam: true,
    enableAmbientPulse: true,
    enableSound: false,
  });

  // Video Config State
  const [videoConfig, setVideoConfig] = useState<VideoConfig>({
    sourceUrl: '',
    isCustomUrl: false,
    playbackRate: 1.0,
    brightness: 100,
    contrast: 110,
    hueRotate: 0,
    glowAmount: 20,
    isPlaying: true,
    isMuted: true,
    syncBackgroundLight: true,
  });

  // 3D Wireframe Mesh Config State
  const [wireframeConfig, setWireframeConfig] = useState<Wireframe3DConfig>({
    particleCount: 1200,
    wireColor: LIGHTING_PRESETS[0].wireColor,
    accentColor: LIGHTING_PRESETS[0].accentColor,
    rotateSpeed: 1.0,
    wireframeStyle: 'dense',
    waveDistortion: 0.5,
    zoom: 1.0,
  });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({
        x: e.clientX / window.innerWidth,
        y: e.clientY / window.innerHeight,
      });
    };
    const handleScroll = () => setScrollY(window.scrollY);

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const applyPreset = (preset: (typeof LIGHTING_PRESETS)[number]) => {
    setLighting((prev) => ({
      ...prev,
      presetName: preset.name,
      ambientColor: preset.ambientColor,
      pointLightColor: preset.pointLightColor,
      cursorLightColor: preset.cursorLightColor,
    }));
    setWireframeConfig((prev) => ({
      ...prev,
      wireColor: preset.wireColor,
      accentColor: preset.accentColor,
    }));
    soundFX.playPresetChange();
  };

  return (
    <div className="min-h-screen bg-[#08081a] text-white font-sans selection:bg-pink-500 selection:text-white overflow-x-clip relative">
      {/* Top Scroll Progress Line */}
      <motion.div
        style={{
          scaleX,
          background: `linear-gradient(to right, ${lighting.pointLightColor}, ${lighting.ambientColor}, ${wireframeConfig.accentColor})`,
        }}
        className="fixed top-0 left-0 right-0 h-[3px] z-50 origin-left"
      />

      {/* Ambient Depth Background */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div
          className="absolute top-[-120px] left-[-100px] w-[560px] h-[560px] rounded-full blur-[130px] opacity-35 transition-colors duration-700"
          style={{ backgroundColor: lighting.ambientColor }}
        />
        <div
          className="absolute bottom-[-120px] right-[-100px] w-[620px] h-[620px] rounded-full blur-[140px] opacity-25 transition-colors duration-700"
          style={{ backgroundColor: wireframeConfig.accentColor }}
        />
        <div
          className="absolute top-[30%] right-[14%] w-[420px] h-[420px] rounded-full blur-[120px] opacity-25 transition-colors duration-700"
          style={{ backgroundColor: lighting.pointLightColor }}
        />

        {/* Cursor Spotlight Beam */}
        {lighting.enableCursorBeam && (
          <div
            className="absolute rounded-full blur-[125px] opacity-35 transition-opacity duration-300 pointer-events-none"
            style={{
              left: `${mousePos.x * 100}%`,
              top: `${mousePos.y * 100}%`,
              width: '560px',
              height: '560px',
              transform: 'translate(-50%, -50%)',
              background: `radial-gradient(circle, ${lighting.cursorLightColor} 0%, ${lighting.pointLightColor} 40%, transparent 70%)`,
            }}
          />
        )}

        {/* Subtle Architectural Grid */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff06_1px,transparent_1px),linear-gradient(to_bottom,#ffffff06_1px,transparent_1px)] bg-[size:4.5rem_4.5rem] [mask-image:radial-gradient(ellipse_70%_55%_at_50%_18%,#000_65%,transparent_100%)]" />
      </div>

      {/* Unified Full-Viewport 3D Pyramid -> Black Diamond Morphing Parallax Stage */}
      <ThemeDiamond
        primaryColor={lighting.pointLightColor}
        secondaryColor={lighting.ambientColor}
        highlightColor={wireframeConfig.accentColor}
        onSparkle={() => soundFX.playClick()}
      />

      {/* Header Navigation */}
      <Navbar lighting={lighting} setLighting={setLighting} />

      {/* Main Scroll-Choreographed Content */}
      <main className="relative z-20">
        {/* SECTION 1: HERO — Content LEFT | 3D Crystal Pyramid RIGHT */}
        <section
          id="hero"
          ref={heroRef}
          className="relative min-h-[100svh] flex items-center px-5 md:px-10 lg:px-14 max-w-7xl mx-auto pt-28 pb-16"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center w-full">
            {/* LEFT: Hero Content */}
            <motion.div
              style={{ y: heroTextY, opacity: heroTextOpacity }}
              initial={{ opacity: 0, x: -36 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.85, ease: SMOOTH_EASE }}
              className="lg:col-span-6 space-y-6"
            >
              <div className="inline-flex items-center gap-2.5 px-4 py-1.5 bg-white/[0.06] border border-white/15 rounded-full text-[10px] uppercase tracking-[0.2em] font-bold">
                <Gem className="w-3.5 h-3.5" style={{ color: wireframeConfig.accentColor }} />
                <span style={{ color: wireframeConfig.accentColor }}>Scroll Morph Engine</span>
                <span className="text-white/25">|</span>
                <span style={{ color: lighting.pointLightColor }}>Pyramid to Diamond</span>
              </div>

              <h1 className="text-5xl sm:text-6xl xl:text-7xl font-extrabold tracking-tighter leading-[1.03] text-white">
                Sculpted in{' '}
                <span
                  className="text-transparent bg-clip-text"
                  style={{
                    backgroundImage: `linear-gradient(120deg, ${lighting.pointLightColor}, ${lighting.ambientColor}, ${wireframeConfig.accentColor})`,
                  }}
                >
                  Liquid Crystal
                </span>{' '}
                &amp; Light.
              </h1>

              <p className="text-base sm:text-lg text-white/65 leading-relaxed max-w-lg">
                Start with the obsidian crystal pyramid on the right — then scroll down and watch it sweep across your screen, morphing into a glowing 10-faceted black diamond.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  onClick={() => {
                    soundFX.playClick();
                    triggerHtmlDownload({
                      primary: lighting.pointLightColor,
                      secondary: lighting.ambientColor,
                      highlight: wireframeConfig.accentColor,
                    });
                  }}
                  className="px-7 py-4 rounded-xl font-bold text-sm text-white shadow-2xl hover:scale-[1.03] active:scale-[0.98] transition-all flex items-center gap-2 border border-white/20 cursor-pointer"
                  style={{
                    background: `linear-gradient(135deg, ${lighting.pointLightColor}, ${lighting.ambientColor})`,
                    boxShadow: `0 18px 40px -12px ${lighting.pointLightColor}66`,
                  }}
                >
                  <Download className="w-4 h-4" />
                  <span>Download HTML</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  onClick={() => {
                    const idx = LIGHTING_PRESETS.findIndex((p) => p.name === lighting.presetName);
                    applyPreset(LIGHTING_PRESETS[(idx + 1) % LIGHTING_PRESETS.length]);
                  }}
                  className="px-7 py-4 bg-white/[0.06] border border-white/15 rounded-xl font-bold text-sm text-white hover:bg-white/[0.12] flex items-center gap-2 transition-all cursor-pointer"
                >
                  <Sun className="w-4 h-4" style={{ color: wireframeConfig.accentColor }} />
                  <span>Mood: {lighting.presetName}</span>
                </button>
              </div>

              {/* Metrics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 border-t border-white/10">
                {GLOSSY_METRICS.map((m, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/10"
                  >
                    <div className="font-extrabold text-base text-white">{m.value}</div>
                    <div className="text-[10px] uppercase tracking-wider text-white/45 mt-0.5">
                      {m.label}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* RIGHT: Open Unobstructed Stage for the Live 3D Crystal Pyramid */}
            <div className="lg:col-span-6 relative h-[320px] sm:h-[420px] lg:h-[580px] flex items-end justify-center pointer-events-none">
              <div className="flex flex-col items-center gap-2 pb-2">
                <span className="text-[10px] font-mono uppercase tracking-[0.26em] text-white/45">
                  01 / Obsidian Pyramid · Drag to spin · Tap to sparkle
                </span>
                <a
                  href="#diamond-story"
                  className="pointer-events-auto inline-flex items-center gap-1.5 text-xs font-medium text-white/60 hover:text-white transition-colors"
                >
                  <span>Scroll to morph into Diamond</span>
                  <ChevronDown className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: CRYSTAL MORPH — 3D Black Diamond LEFT | Narrative & Mood Switcher RIGHT */}
        <section
          id="diamond-story"
          ref={storyRef}
          className="relative min-h-[96svh] flex items-center px-5 md:px-10 lg:px-14 max-w-7xl mx-auto py-20"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center w-full">
            {/* LEFT: Open Unobstructed Stage where the Black Diamond Glides In */}
            <div className="lg:col-span-6 order-2 lg:order-1 relative h-[220px] lg:h-[580px] flex items-end justify-center pointer-events-none">
              <span className="text-[10px] font-mono uppercase tracking-[0.26em] text-white/45 pb-2">
                02 / 10-Faceted Black Diamond · Interactive GLSL
              </span>
            </div>

            {/* RIGHT: Scroll-Synced Parallax Content & Live Crystal Mood Controls */}
            <motion.div
              style={{ y: storyContentY }}
              initial={{ opacity: 0, x: 42 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.85, ease: SMOOTH_EASE }}
              className="lg:col-span-6 order-1 lg:order-2 space-y-6"
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-white/[0.06] border border-white/15 rounded-full text-[10px] uppercase tracking-[0.22em] font-bold text-white/80">
                <Palette className="w-3.5 h-3.5" style={{ color: lighting.pointLightColor }} />
                <span>Refractive Theme Sync</span>
              </div>

              <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.08] text-white">
                One Living Crystal.{' '}
                <span
                  className="text-transparent bg-clip-text"
                  style={{
                    backgroundImage: `linear-gradient(120deg, ${wireframeConfig.accentColor}, ${lighting.pointLightColor})`,
                  }}
                >
                  Every Facet Alive.
                </span>
              </h2>

              <p className="text-base text-white/65 leading-relaxed max-w-lg">
                As you scrolled, the sharp 4-sided pyramid swept across the viewport and re-faceted into a polished obsidian diamond with mirror table reflections, neon ridge highlights, and shimmering internal crystal inclusions.
              </p>

              {/* Interactive Crystal Palette Selector */}
              <div className="rounded-3xl bg-[#0c0c24]/80 border border-white/15 p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-widest text-white/75">
                    Select Crystal Aura
                  </span>
                  <span className="text-[11px] font-mono" style={{ color: wireframeConfig.accentColor }}>
                    {lighting.presetName}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {LIGHTING_PRESETS.map((preset) => {
                    const active = lighting.presetName === preset.name;
                    return (
                      <button
                        key={preset.id}
                        onClick={() => applyPreset(preset)}
                        className={`p-3 rounded-2xl border text-left transition-all flex items-center justify-between cursor-pointer ${
                          active
                            ? 'bg-white/[0.1] border-white/35 shadow-lg'
                            : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.07] hover:border-white/20'
                        }`}
                      >
                        <div className="min-w-0 pr-2">
                          <div className="text-xs font-bold text-white truncate">{preset.name}</div>
                          <div className="text-[10px] text-white/45 truncate mt-0.5">
                            {preset.description}
                          </div>
                        </div>
                        <div className="flex items-center -space-x-1 shrink-0">
                          <span
                            className="w-4 h-4 rounded-full border border-[#08081a]"
                            style={{ backgroundColor: preset.pointLightColor }}
                          />
                          <span
                            className="w-4 h-4 rounded-full border border-[#08081a]"
                            style={{ backgroundColor: preset.accentColor }}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 text-center">
                {[
                  { value: '4 → 10', label: 'Live Facet Morph' },
                  { value: '5x', label: 'Scroll Spin Arc' },
                  { value: 'GLSL', label: 'Custom Shaders' },
                ].map((stat, idx) => (
                  <div
                    key={idx}
                    className="py-3.5 px-2 rounded-2xl bg-white/[0.04] border border-white/10"
                  >
                    <div className="text-lg font-extrabold text-white">{stat.value}</div>
                    <div className="text-[10px] uppercase tracking-wider text-white/45 mt-0.5">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* SECTION 3: NEURAL VIDEO LAB — Video Card LEFT | Diamond Companion RIGHT */}
        <section
          id="video-lab"
          ref={videoLabRef}
          className="relative min-h-[85svh] flex items-center px-5 md:px-10 lg:px-14 max-w-7xl mx-auto py-20"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center w-full">
            {/* LEFT: Interactive Cyber Video Card */}
            <motion.div
              style={{ y: videoCardY }}
              initial={{ opacity: 0, x: -36 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.85, ease: SMOOTH_EASE }}
              className="lg:col-span-7 space-y-5"
            >
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 px-3.5 py-1 bg-white/[0.06] border border-white/15 rounded-full text-[10px] uppercase tracking-[0.2em] font-bold text-white/75">
                  <Sparkles className="w-3.5 h-3.5" style={{ color: wireframeConfig.accentColor }} />
                  <span>03 / Specular Video Canvas</span>
                </div>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                  Dynamic Media Meets{' '}
                  <span style={{ color: lighting.pointLightColor }}>Real-Time Refraction</span>
                </h2>
              </div>

              <VideoHeroCard
                videoConfig={videoConfig}
                setVideoConfig={setVideoConfig}
                lighting={lighting}
                mousePos={mousePos}
              />
            </motion.div>

            {/* RIGHT: Open Space where the Diamond Sweeps Back Right */}
            <div className="lg:col-span-5 hidden lg:flex h-[480px] items-end justify-center pointer-events-none">
              <span className="text-[10px] font-mono uppercase tracking-[0.24em] text-white/45 pb-2">
                Crystal returns right · Drag or sparkle
              </span>
            </div>
          </div>
        </section>

        {/* SECTION 4: FLUID SCROLL FEATURES MATRIX */}
        <section id="features" className="relative py-24 px-5 md:px-10 lg:px-14 max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7, ease: SMOOTH_EASE }}
            className="text-center max-w-2xl mx-auto mb-14"
          >
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-purple-500/10 border border-purple-400/30 text-purple-300 text-xs font-semibold uppercase tracking-wider mb-3">
              <Layers className="w-3.5 h-3.5" />
              Fluid Scroll Architecture
            </div>
            <h2 className="text-3xl md:text-4xl font-black text-white">
              Glossy Cards with{' '}
              <span style={{ color: wireframeConfig.accentColor }}>Ray-Traced Reflections</span>
            </h2>
            <p className="mt-3 text-sm text-white/60">
              Hover over each card to project dynamic specular lighting across glass boundaries.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURE_CARDS.map((card, idx) => (
              <motion.div
                key={card.id}
                initial={{ opacity: 0, y: 34 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.65, delay: idx * 0.08, ease: SMOOTH_EASE }}
              >
                <GlossyCard
                  title={card.title}
                  subtitle={card.subtitle}
                  description={card.description}
                  iconName={card.icon}
                  badge={card.badge}
                  lightingColor={lighting.pointLightColor}
                />
              </motion.div>
            ))}
          </div>
        </section>

        {/* SECTION 5: INTERACTIVE 3D WEBGL & LIGHTING STUDIO */}
        <InteractiveShowcase
          lighting={lighting}
          setLighting={setLighting}
          wireframeConfig={wireframeConfig}
          setWireframeConfig={setWireframeConfig}
          mousePos={mousePos}
          scrollY={scrollY}
        />
      </main>

      {/* Floating Interactive Studio Dock */}
      <LightingStudioDock
        lighting={lighting}
        setLighting={setLighting}
        wireframeConfig={wireframeConfig}
        setWireframeConfig={setWireframeConfig}
      />

      {/* Footer */}
      <div className="relative z-20">
        <Footer />
      </div>
    </div>
  );
}
