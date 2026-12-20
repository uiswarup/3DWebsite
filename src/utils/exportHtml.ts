export interface ExportThemeColors {
  primary?: string;
  secondary?: string;
  highlight?: string;
}

export function generateStandaloneHtml(theme: ExportThemeColors = {}): string {
  const primary = theme.primary || '#ec4899';
  const secondary = theme.secondary || '#8b5cf6';
  const highlight = theme.highlight || '#38bdf8';

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>GLOSS.3D — Three.js + GSAP Scroll-Morph Pyramid to Diamond</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&display=swap');
    * { box-sizing: border-box; }
    html { scroll-behavior: smooth; color-scheme: dark; }
    body {
      margin: 0;
      font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
      background: #08081a;
      color: #ffffff;
      overflow-x: hidden;
    }
    ::-webkit-scrollbar { width: 6px; }
    ::-webkit-scrollbar-track { background: rgba(255,255,255,0.04); }
    ::-webkit-scrollbar-thumb { background: __PRIMARY__66; border-radius: 8px; }
    ::-webkit-scrollbar-thumb:hover { background: __HIGHLIGHT__b3; }
    .ember {
      position: fixed;
      width: 4px;
      height: 4px;
      border-radius: 9999px;
      pointer-events: none;
      opacity: 0;
      z-index: 12;
      will-change: transform, opacity;
    }
    .gloss-card {
      position: relative;
      overflow: hidden;
      transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.35s ease;
    }
    .gloss-card:hover { transform: translateY(-6px); }
    .gloss-ray {
      position: absolute;
      inset: 0;
      pointer-events: none;
      opacity: 0;
      transition: opacity 0.25s ease;
    }
    .gloss-card:hover .gloss-ray { opacity: 1; }
  </style>
</head>
<body class="min-h-screen relative selection:bg-pink-500 selection:text-white">

  <!-- Top Scroll Progress Line (GSAP Scrubbed) -->
  <div id="topProgress" class="fixed top-0 left-0 right-0 h-[3px] z-50 origin-left"
       style="transform:scaleX(0);background:linear-gradient(to right,__PRIMARY__,__SECONDARY__,__HIGHLIGHT__);"></div>

  <!-- Ambient Theme Depth Layer -->
  <div class="fixed inset-0 pointer-events-none z-0 overflow-hidden">
    <div id="orb1" class="absolute top-[-120px] left-[-100px] w-[560px] h-[560px] rounded-full blur-[130px] opacity-35 transition-colors duration-700" style="background:__SECONDARY__;"></div>
    <div id="orb2" class="absolute bottom-[-120px] right-[-100px] w-[620px] h-[620px] rounded-full blur-[140px] opacity-25 transition-colors duration-700" style="background:__HIGHLIGHT__;"></div>
    <div id="orb3" class="absolute top-[30%] right-[14%] w-[420px] h-[420px] rounded-full blur-[120px] opacity-25 transition-colors duration-700" style="background:__PRIMARY__;"></div>
    <div id="spotlight" class="absolute rounded-full blur-[125px] opacity-35 -translate-x-1/2 -translate-y-1/2"
         style="width:560px;height:560px;background:radial-gradient(circle,__HIGHLIGHT__ 0%,__PRIMARY__ 40%,transparent 70%);"></div>
    <div class="absolute inset-0 bg-[linear-gradient(to_right,#ffffff06_1px,transparent_1px),linear-gradient(to_bottom,#ffffff06_1px,transparent_1px)] bg-[size:4.5rem_4.5rem]"
         style="mask-image:radial-gradient(ellipse 70% 55% at 50% 18%, #000 65%, transparent 100%);"></div>
  </div>

  <!-- Full-Viewport Three.js Morphing 3D Pyramid -> Black Diamond Stage -->
  <div aria-hidden="true" class="fixed inset-0 z-[15] pointer-events-none overflow-hidden">
    <canvas id="crystalCanvas" class="w-full h-full block"></canvas>
  </div>

  <!-- Navbar -->
  <header class="fixed top-0 left-0 right-0 z-40 px-4 py-5 md:px-10">
    <div class="max-w-7xl mx-auto rounded-full bg-white/[0.05] backdrop-blur-2xl border border-white/15 px-5 md:px-6 py-3 flex items-center justify-between shadow-2xl">
      <a href="#hero" class="flex items-center gap-3 group">
        <div id="logoMark" class="w-8 h-8 rounded-lg transform rotate-45 shadow-lg flex items-center justify-center transition-transform duration-500 group-hover:rotate-90"
             style="background:linear-gradient(to top right,__PRIMARY__,__HIGHLIGHT__);">
          <div class="w-3 h-3 bg-[#08081a] rounded-sm transform -rotate-45"></div>
        </div>
        <div class="flex flex-col leading-tight">
          <span class="font-extrabold text-base tracking-tight">GLOSS<span id="logoDot" style="color:__PRIMARY__;">.3D</span></span>
          <span class="text-[9px] font-mono tracking-widest text-white/45 uppercase">THREE.JS + GSAP</span>
        </div>
      </a>

      <nav class="hidden md:flex items-center gap-7 text-sm font-medium text-white/70">
        <a href="#hero" class="hover:text-white transition-colors">Pyramid</a>
        <a href="#diamond-story" class="hover:text-white transition-colors">Diamond</a>
        <a href="#video-lab" class="hover:text-white transition-colors">Media Lab</a>
        <a href="#features" class="hover:text-white transition-colors">Features</a>
        <a href="#showcase" class="hover:text-white transition-colors">3D Studio</a>
      </nav>

      <button onclick="downloadSelf()" class="text-white font-bold text-xs px-5 py-2.5 rounded-full border border-white/20 cursor-pointer transition-transform hover:scale-105 active:scale-95"
              id="navBtn" style="background:linear-gradient(135deg,__PRIMARY__,__SECONDARY__);">
        Download HTML
      </button>
    </div>
  </header>

  <main class="relative z-20">
    <!-- SECTION 1: Content LEFT | 3D Crystal Pyramid RIGHT -->
    <section id="hero" class="min-h-[100svh] flex items-center px-5 md:px-10 lg:px-14 max-w-7xl mx-auto pt-28 pb-16">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center w-full">
        <div id="heroContent" class="lg:col-span-6 space-y-6">
          <div class="hero-stagger inline-flex items-center gap-2.5 px-4 py-1.5 bg-white/[0.06] border border-white/15 rounded-full text-[10px] uppercase tracking-[0.2em] font-bold">
            <span id="badgeLeft" style="color:__HIGHLIGHT__;">GSAP ScrollTrigger</span>
            <span class="text-white/25">|</span>
            <span id="badgeRight" style="color:__PRIMARY__;">Pyramid to Diamond</span>
          </div>

          <h1 class="hero-stagger text-5xl sm:text-6xl xl:text-7xl font-extrabold tracking-tighter leading-[1.03]">
            Sculpted in <span id="heroGrad" class="text-transparent bg-clip-text"
              style="background-image:linear-gradient(120deg,__PRIMARY__,__SECONDARY__,__HIGHLIGHT__);">Liquid Crystal</span> &amp; Light.
          </h1>

          <p class="hero-stagger text-base sm:text-lg text-white/65 leading-relaxed max-w-lg">
            Start with the obsidian crystal pyramid on the right — then scroll down and watch GSAP + Three.js sweep it across your screen, morphing smoothly into a glowing 10-faceted black diamond.
          </p>

          <div class="hero-stagger flex flex-wrap items-center gap-4 pt-2">
            <button onclick="downloadSelf()" id="heroCta"
                    class="px-7 py-4 rounded-xl font-bold text-sm text-white border border-white/20 cursor-pointer hover:scale-[1.03] active:scale-[0.98] transition-transform"
                    style="background:linear-gradient(135deg,__PRIMARY__,__SECONDARY__);box-shadow:0 18px 40px -12px __PRIMARY__66;">
              Download HTML File
            </button>
            <button onclick="cycleMood()"
                    class="px-7 py-4 bg-white/[0.06] border border-white/15 rounded-xl font-bold text-sm text-white hover:bg-white/[0.12] transition-colors cursor-pointer">
              Mood: <span id="moodLabel">Cyber Violet</span>
            </button>
          </div>

          <div class="hero-stagger grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 border-t border-white/10">
            <div class="p-3.5 rounded-2xl bg-white/[0.04] border border-white/10"><div class="font-extrabold text-base">60 FPS</div><div class="text-[10px] uppercase tracking-wider text-white/45 mt-0.5">WebGL Render</div></div>
            <div class="p-3.5 rounded-2xl bg-white/[0.04] border border-white/10"><div class="font-extrabold text-base">GSAP 3</div><div class="text-[10px] uppercase tracking-wider text-white/45 mt-0.5">ScrollTrigger</div></div>
            <div class="p-3.5 rounded-2xl bg-white/[0.04] border border-white/10"><div class="font-extrabold text-base">4 → 10</div><div class="text-[10px] uppercase tracking-wider text-white/45 mt-0.5">Facet Morph</div></div>
            <div class="p-3.5 rounded-2xl bg-white/[0.04] border border-white/10"><div class="font-extrabold text-base">1 File</div><div class="text-[10px] uppercase tracking-wider text-white/45 mt-0.5">Pure HTML</div></div>
          </div>
        </div>

        <div class="lg:col-span-6 h-[300px] sm:h-[400px] lg:h-[580px] flex items-end justify-center pointer-events-none">
          <div class="flex flex-col items-center gap-2 pb-2 text-center">
            <span class="text-[10px] font-mono uppercase tracking-[0.26em] text-white/45">01 / Obsidian Pyramid · Drag to spin · Tap to sparkle</span>
            <a href="#diamond-story" class="pointer-events-auto text-xs font-medium text-white/60 hover:text-white transition-colors">Scroll to morph into Diamond ↓</a>
          </div>
        </div>
      </div>
    </section>

    <!-- SECTION 2: 3D Black Diamond LEFT | Narrative & Aura Switcher RIGHT -->
    <section id="diamond-story" class="min-h-[96svh] flex items-center px-5 md:px-10 lg:px-14 max-w-7xl mx-auto py-20">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center w-full">
        <div class="lg:col-span-6 order-2 lg:order-1 h-[240px] lg:h-[580px] flex items-end justify-center pointer-events-none">
          <span class="text-[10px] font-mono uppercase tracking-[0.26em] text-white/45 pb-2">02 / 10-Faceted Black Diamond · Interactive GLSL</span>
        </div>

        <div id="storyContent" class="lg:col-span-6 order-1 lg:order-2 space-y-6">
          <div class="inline-flex items-center gap-2 px-3.5 py-1.5 bg-white/[0.06] border border-white/15 rounded-full text-[10px] uppercase tracking-[0.22em] font-bold text-white/80">
            Refractive Theme Sync
          </div>
          <h2 class="text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.08]">
            One Living Crystal. <span id="storyGrad" class="text-transparent bg-clip-text"
              style="background-image:linear-gradient(120deg,__HIGHLIGHT__,__PRIMARY__);">Every Facet Alive.</span>
          </h2>
          <p class="text-base text-white/65 leading-relaxed max-w-lg">
            As you scrolled, GSAP drove the sharp 4-sided pyramid across the viewport and morphed every vertex into a polished obsidian diamond with mirror table reflections, neon facet ridges, and twinkling internal crystal flecks.
          </p>

          <div class="rounded-3xl bg-[#0c0c24]/80 border border-white/15 p-5 sm:p-6 space-y-4">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold uppercase tracking-widest text-white/75">Select Crystal Aura</span>
              <span id="auraName" class="text-[11px] font-mono" style="color:__HIGHLIGHT__;">Cyber Violet</span>
            </div>
            <div id="presetGrid" class="grid grid-cols-1 sm:grid-cols-2 gap-2.5"></div>
          </div>

          <div class="grid grid-cols-3 gap-3 text-center">
            <div class="py-3.5 px-2 rounded-2xl bg-white/[0.04] border border-white/10"><div class="text-lg font-extrabold">4 → 10</div><div class="text-[10px] uppercase tracking-wider text-white/45 mt-0.5">Live Morph</div></div>
            <div class="py-3.5 px-2 rounded-2xl bg-white/[0.04] border border-white/10"><div class="text-lg font-extrabold">5x</div><div class="text-[10px] uppercase tracking-wider text-white/45 mt-0.5">Scroll Spin</div></div>
            <div class="py-3.5 px-2 rounded-2xl bg-white/[0.04] border border-white/10"><div class="text-lg font-extrabold">GLSL</div><div class="text-[10px] uppercase tracking-wider text-white/45 mt-0.5">Shaders</div></div>
          </div>
        </div>
      </div>
    </section>

    <!-- SECTION 3: Neural Video Visualizer LEFT | Diamond Returns RIGHT -->
    <section id="video-lab" class="min-h-[85svh] flex items-center px-5 md:px-10 lg:px-14 max-w-7xl mx-auto py-20">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center w-full">
        <div id="videoContent" class="lg:col-span-7 space-y-5">
          <div class="inline-flex items-center gap-2 px-3.5 py-1 bg-white/[0.06] border border-white/15 rounded-full text-[10px] uppercase tracking-[0.2em] font-bold text-white/75">
            03 / Specular Video Canvas
          </div>
          <h2 class="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Dynamic Media Meets <span id="videoAccent" style="color:__PRIMARY__;">Real-Time Refraction</span>
          </h2>
          <div class="rounded-3xl p-[1px] bg-gradient-to-b from-white/20 via-white/5 to-white/15 shadow-2xl">
            <div class="rounded-[23px] bg-[#0c0c24]/90 p-4 border border-white/15 space-y-3">
              <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span class="font-bold tracking-wide uppercase">3D Cyber Neural Visualizer</span>
                <div class="flex items-center gap-2">
                  <button onclick="toggleVideoPlay()" id="playBtn" class="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-bold cursor-pointer">Pause</button>
                  <label class="px-3 py-1.5 rounded-lg text-[10px] font-bold cursor-pointer text-white" id="uploadLabel" style="background:__PRIMARY__;">
                    Upload Video
                    <input type="file" accept="video/*" class="hidden" onchange="handleVideoUpload(event)" />
                  </label>
                </div>
              </div>
              <div class="relative aspect-video rounded-2xl overflow-hidden bg-black border border-white/10">
                <canvas id="videoCanvas" width="640" height="360" class="w-full h-full object-cover"></canvas>
                <video id="customVideo" class="hidden w-full h-full object-cover" autoplay loop muted playsinline></video>
              </div>
              <div class="flex flex-wrap items-center justify-between gap-4 text-[11px] text-white/60 pt-1">
                <label class="flex items-center gap-2">Speed <input id="vidSpeed" type="range" min="0.2" max="2.5" step="0.1" value="1" class="accent-pink-500 w-24" /></label>
                <label class="flex items-center gap-2">Glow <input id="vidGlow" type="range" min="0" max="40" step="1" value="18" class="accent-cyan-400 w-24" /></label>
              </div>
            </div>
          </div>
        </div>
        <div class="lg:col-span-5 hidden lg:flex h-[480px] items-end justify-center pointer-events-none">
          <span class="text-[10px] font-mono uppercase tracking-[0.24em] text-white/45 pb-2">Crystal returns right · Drag or sparkle</span>
        </div>
      </div>
    </section>

    <!-- SECTION 4: Glossy Feature Matrix -->
    <section id="features" class="py-24 px-5 md:px-10 lg:px-14 max-w-7xl mx-auto">
      <div class="text-center max-w-2xl mx-auto mb-14 reveal-up">
        <div class="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-purple-500/10 border border-purple-400/30 text-purple-300 text-xs font-semibold uppercase tracking-wider mb-3">
          Fluid Scroll Architecture
        </div>
        <h2 class="text-3xl md:text-4xl font-black">Glossy Cards with <span id="featAccent" style="color:__HIGHLIGHT__;">Ray-Traced Reflections</span></h2>
        <p class="mt-3 text-sm text-white/60">Hover over each card to project dynamic specular lighting across glass boundaries.</p>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div class="gloss-card reveal-up rounded-3xl bg-[#0c0c24]/85 border border-white/15 p-6">
          <div class="gloss-ray"></div>
          <div class="relative z-10"><span class="text-[10px] font-bold uppercase tracking-widest text-cyan-400">Section 01</span><h3 class="text-lg font-bold mt-2">Obsidian Pyramid</h3><p class="text-xs text-white/60 mt-2 leading-relaxed">Razor-sharp 4-faced crystal hovering right alongside the hero headline with neon ridge highlights.</p></div>
        </div>
        <div class="gloss-card reveal-up rounded-3xl bg-[#0c0c24]/85 border border-white/15 p-6">
          <div class="gloss-ray"></div>
          <div class="relative z-10"><span class="text-[10px] font-bold uppercase tracking-widest text-pink-400">GSAP Scrub</span><h3 class="text-lg font-bold mt-2">Sweeping Morph</h3><p class="text-xs text-white/60 mt-2 leading-relaxed">ScrollTrigger drives a silk-smooth S-curve flight from right to left with mid-air scale swell.</p></div>
        </div>
        <div class="gloss-card reveal-up rounded-3xl bg-[#0c0c24]/85 border border-white/15 p-6">
          <div class="gloss-ray"></div>
          <div class="relative z-10"><span class="text-[10px] font-bold uppercase tracking-widest text-purple-400">Section 02</span><h3 class="text-lg font-bold mt-2">Black Diamond</h3><p class="text-xs text-white/60 mt-2 leading-relaxed">10-faceted brilliant cut with mirror table sheen, luminous veins, and glittering crystal flecks.</p></div>
        </div>
        <div class="gloss-card reveal-up rounded-3xl bg-[#0c0c24]/85 border border-white/15 p-6">
          <div class="gloss-ray"></div>
          <div class="relative z-10"><span class="text-[10px] font-bold uppercase tracking-widest text-cyan-400">Pure HTML</span><h3 class="text-lg font-bold mt-2">Zero Build Setup</h3><p class="text-xs text-white/60 mt-2 leading-relaxed">Built with vanilla HTML, Three.js, and GSAP — double-click and run anywhere instantly.</p></div>
        </div>
      </div>
    </section>

    <!-- SECTION 5: Interactive 3D Wireframe Studio -->
    <section id="showcase" class="py-24 px-5 md:px-10 lg:px-14 max-w-7xl mx-auto">
      <div class="text-center max-w-3xl mx-auto mb-14 reveal-up">
        <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 text-xs font-semibold uppercase tracking-wider mb-4">
          Interactive 3D Studio
        </div>
        <h2 class="text-3xl md:text-5xl font-black tracking-tight">
          Specular Lighting &amp; <span id="showGrad" class="bg-clip-text text-transparent" style="background-image:linear-gradient(to right,__SECONDARY__,__PRIMARY__,__HIGHLIGHT__);">3D Neural Mesh</span>
        </h2>
      </div>
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center reveal-up">
        <div class="lg:col-span-7 h-[460px] rounded-3xl bg-[#0c0c24]/90 border border-white/15 relative overflow-hidden shadow-2xl">
          <div id="wireStage" class="w-full h-full"></div>
          <div class="absolute top-4 left-4 p-1.5 rounded-2xl bg-[#08081a]/85 border border-white/15 flex items-center gap-1 text-xs">
            <button onclick="setWireMat('holo')" class="px-2.5 py-1 rounded-xl bg-purple-600 text-white font-semibold cursor-pointer">Holo</button>
            <button onclick="setWireMat('glass')" class="px-2.5 py-1 rounded-xl hover:bg-white/10 text-white/70 font-semibold cursor-pointer">Glass</button>
            <button onclick="setWireMat('chrome')" class="px-2.5 py-1 rounded-xl hover:bg-white/10 text-white/70 font-semibold cursor-pointer">Chrome</button>
            <button onclick="setWireMat('emerald')" class="px-2.5 py-1 rounded-xl hover:bg-white/10 text-white/70 font-semibold cursor-pointer">Emerald</button>
          </div>
        </div>
        <div class="lg:col-span-5 rounded-3xl bg-[#0c0c24]/85 border border-white/15 p-6 md:p-8 space-y-5">
          <h3 class="font-bold text-lg pb-3 border-b border-white/10">Live Specular Inspector</h3>
          <div class="space-y-4 text-xs">
            <label class="block">
              <div class="flex justify-between mb-1.5 text-white/75"><span>Rotation Speed</span><span id="wireSpeedVal" class="font-mono text-cyan-400">1.0x</span></div>
              <input id="wireSpeed" type="range" min="0.2" max="3.0" step="0.1" value="1.0" class="w-full accent-cyan-400 cursor-pointer" />
            </label>
            <label class="block">
              <div class="flex justify-between mb-1.5 text-white/75"><span>Wireframe Accent Color</span><span id="wireColorVal" class="font-mono">__PRIMARY__</span></div>
              <input id="wireColor" type="color" value="__PRIMARY__" class="w-full h-9 rounded-xl bg-transparent border border-white/15 cursor-pointer" />
            </label>
            <p class="text-[11px] text-white/50 leading-relaxed pt-2 border-t border-white/10">
              Built with Three.js r128 + GSAP 3.12 ScrollTrigger in a single portable HTML file. Click &amp; drag directly over the morphing crystal in upper sections to spin it or tap to trigger a sparkle burst.
            </p>
          </div>
        </div>
      </div>
    </section>
  </main>

  <footer class="relative z-20 py-10 text-center text-xs text-white/45 border-t border-white/10">
    GLOSS.3D — Pure HTML, Three.js &amp; GSAP ScrollTrigger Edition
  </footer>

  <!-- CDN Dependencies: Three.js + GSAP + ScrollTrigger -->
  <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js"></script>
  <script>
    const PRESETS = [
      { name: 'Cyber Violet', primary: '#ec4899', secondary: '#8b5cf6', highlight: '#38bdf8', desc: 'Neon magenta & deep violet' },
      { name: 'Hyper Cyan', primary: '#3b82f6', secondary: '#06b6d4', highlight: '#67e8f9', desc: 'Electric azure refraction' },
      { name: 'Liquid Gold', primary: '#ef4444', secondary: '#f59e0b', highlight: '#fde047', desc: 'Champagne gold solar flare' },
      { name: 'Prism Diamond', primary: '#a855f7', secondary: '#cbd5e1', highlight: '#ffffff', desc: 'Platinum chromatic crystal' },
      { name: 'Obsidian Emerald', primary: '#06b6d4', secondary: '#10b981', highlight: '#6ee7b7', desc: 'Deep emerald neon lattice' }
    ];
    let activePreset = { name: 'Custom', primary: '__PRIMARY__', secondary: '__SECONDARY__', highlight: '__HIGHLIGHT__' };
    let presetIdx = Math.max(0, PRESETS.findIndex(p => p.primary.toLowerCase() === activePreset.primary.toLowerCase()));
    if (PRESETS[presetIdx] && PRESETS[presetIdx].primary.toLowerCase() === activePreset.primary.toLowerCase()) {
      activePreset = PRESETS[presetIdx];
    }

    const colorState = {
      p: new THREE.Color(activePreset.primary),
      s: new THREE.Color(activePreset.secondary),
      h: new THREE.Color(activePreset.highlight)
    };

    const presetGrid = document.getElementById('presetGrid');
    function renderPresets() {
      presetGrid.innerHTML = '';
      PRESETS.forEach((p, idx) => {
        const isAct = p.name === activePreset.name;
        const btn = document.createElement('button');
        btn.className = 'p-3 rounded-2xl border text-left transition-all flex items-center justify-between cursor-pointer ' +
          (isAct ? 'bg-white/[0.12] border-white/40 shadow-lg' : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.08]');
        btn.onclick = () => applyPreset(idx);
        btn.innerHTML = '<div class="min-w-0 pr-2"><div class="text-xs font-bold text-white truncate">' + p.name +
          '</div><div class="text-[10px] text-white/45 truncate mt-0.5">' + p.desc + '</div></div>' +
          '<div class="flex -space-x-1 shrink-0"><span class="w-4 h-4 rounded-full border border-[#08081a]" style="background:' + p.primary +
          '"></span><span class="w-4 h-4 rounded-full border border-[#08081a]" style="background:' + p.highlight + '"></span></div>';
        presetGrid.appendChild(btn);
      });
    }

    function applyPreset(idx) {
      presetIdx = idx;
      activePreset = PRESETS[idx];
      const { primary: p, secondary: s, highlight: h, name } = activePreset;
      const tp = new THREE.Color(p), ts = new THREE.Color(s), th = new THREE.Color(h);
      if (window.gsap) {
        gsap.to(colorState.p, { r: tp.r, g: tp.g, b: tp.b, duration: 0.7, ease: 'power2.out' });
        gsap.to(colorState.s, { r: ts.r, g: ts.g, b: ts.b, duration: 0.7, ease: 'power2.out' });
        gsap.to(colorState.h, { r: th.r, g: th.g, b: th.b, duration: 0.7, ease: 'power2.out' });
      } else {
        colorState.p.copy(tp); colorState.s.copy(ts); colorState.h.copy(th);
      }
      document.getElementById('moodLabel').textContent = name;
      document.getElementById('auraName').textContent = name;
      document.getElementById('auraName').style.color = h;
      document.getElementById('orb1').style.background = s;
      document.getElementById('orb2').style.background = h;
      document.getElementById('orb3').style.background = p;
      document.getElementById('topProgress').style.background = 'linear-gradient(to right,' + p + ',' + s + ',' + h + ')';
      document.getElementById('spotlight').style.background = 'radial-gradient(circle,' + h + ' 0%,' + p + ' 40%,transparent 70%)';
      document.getElementById('logoMark').style.background = 'linear-gradient(to top right,' + p + ',' + h + ')';
      document.getElementById('logoDot').style.color = p;
      document.getElementById('navBtn').style.background = 'linear-gradient(135deg,' + p + ',' + s + ')';
      document.getElementById('heroCta').style.background = 'linear-gradient(135deg,' + p + ',' + s + ')';
      document.getElementById('heroCta').style.boxShadow = '0 18px 40px -12px ' + p + '66';
      document.getElementById('heroGrad').style.backgroundImage = 'linear-gradient(120deg,' + p + ',' + s + ',' + h + ')';
      document.getElementById('storyGrad').style.backgroundImage = 'linear-gradient(120deg,' + h + ',' + p + ')';
      document.getElementById('badgeLeft').style.color = h;
      document.getElementById('badgeRight').style.color = p;
      document.getElementById('videoAccent').style.color = p;
      document.getElementById('uploadLabel').style.background = p;
      document.getElementById('featAccent').style.color = h;
      document.getElementById('showGrad').style.backgroundImage = 'linear-gradient(to right,' + s + ',' + p + ',' + h + ')';
      document.getElementById('wireColor').value = p;
      document.getElementById('wireColorVal').textContent = p;
      if (window.__setWireColor) window.__setWireColor(p, h);
      renderPresets();
    }
    window.cycleMood = () => applyPreset((presetIdx + 1) % PRESETS.length);
    renderPresets();
    document.getElementById('moodLabel').textContent = activePreset.name;
    document.getElementById('auraName').textContent = activePreset.name;

    // Cursor spotlight + glossy card ray follower
    const spotlight = document.getElementById('spotlight');
    let pxNorm = 0, pyNorm = 0;
    window.addEventListener('pointermove', e => {
      spotlight.style.left = e.clientX + 'px';
      spotlight.style.top = e.clientY + 'px';
      pxNorm = (e.clientX / Math.max(1, innerWidth)) * 2 - 1;
      pyNorm = (e.clientY / Math.max(1, innerHeight)) * 2 - 1;
    }, { passive: true });
    document.querySelectorAll('.gloss-card').forEach(card => {
      const ray = card.querySelector('.gloss-ray');
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        ray.style.background = 'radial-gradient(220px circle at ' + (e.clientX - r.left) + 'px ' + (e.clientY - r.top) + 'px, ' + activePreset.primary + '44, transparent 75%)';
      });
    });

    // Video Canvas Visualizer
    const vCanvas = document.getElementById('videoCanvas');
    const vCtx = vCanvas.getContext('2d');
    const vidEl = document.getElementById('customVideo');
    let vPlaying = true, vAngle = 0, vSpeed = 1, vGlow = 18;
    document.getElementById('vidSpeed').addEventListener('input', e => { vSpeed = +e.target.value; vidEl.playbackRate = vSpeed; });
    document.getElementById('vidGlow').addEventListener('input', e => { vGlow = +e.target.value; });
    window.toggleVideoPlay = () => {
      vPlaying = !vPlaying;
      document.getElementById('playBtn').textContent = vPlaying ? 'Pause' : 'Play';
      if (!vidEl.classList.contains('hidden')) { vPlaying ? vidEl.play() : vidEl.pause(); }
    };
    window.handleVideoUpload = e => {
      const f = e.target.files[0]; if (!f) return;
      vidEl.src = URL.createObjectURL(f);
      vidEl.classList.remove('hidden'); vCanvas.classList.add('hidden');
      vPlaying = true; document.getElementById('playBtn').textContent = 'Pause'; vidEl.play();
    };
    (function drawVid() {
      requestAnimationFrame(drawVid);
      if (!vPlaying) return;
      vAngle += 0.018 * vSpeed;
      vCtx.fillStyle = '#05030a';
      vCtx.fillRect(0, 0, vCanvas.width, vCanvas.height);
      vCtx.save(); vCtx.translate(vCanvas.width / 2, vCanvas.height / 2);
      vCtx.shadowBlur = vGlow;
      for (let r = 0; r < 18; r++) {
        const phi = (r / 18) * Math.PI;
        vCtx.beginPath();
        for (let c = 0; c <= 26; c++) {
          const th = (c / 26) * Math.PI * 2 + vAngle;
          const x = 108 * Math.sin(phi) * Math.sin(th), y = 108 * Math.cos(phi), z = 108 * Math.sin(phi) * Math.cos(th);
          const sc = 270 / (270 + z);
          if (c === 0) vCtx.moveTo(x * sc, y * sc); else vCtx.lineTo(x * sc, y * sc);
        }
        vCtx.strokeStyle = r % 2 === 0 ? activePreset.primary : activePreset.highlight;
        vCtx.shadowColor = vCtx.strokeStyle;
        vCtx.lineWidth = 1.25;
        vCtx.stroke();
      }
      vCtx.restore();
    })();

    // Section 5: Interactive 3D Wireframe Showcase
    (function initWireShowcase() {
      const stage = document.getElementById('wireStage');
      const wScene = new THREE.Scene();
      const wCam = new THREE.PerspectiveCamera(45, (stage.clientWidth || 600) / (stage.clientHeight || 460), 0.1, 100);
      wCam.position.z = 13;
      const wRend = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      wRend.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
      wRend.setSize(stage.clientWidth || 600, stage.clientHeight || 460);
      stage.appendChild(wRend.domElement);
      const wGroup = new THREE.Group(); wScene.add(wGroup);
      const wMat = new THREE.MeshBasicMaterial({ color: activePreset.primary, wireframe: true, transparent: true, opacity: 0.72 });
      const pMat = new THREE.PointsMaterial({ color: activePreset.highlight, size: 0.11, transparent: true, opacity: 0.9 });
      const ico = new THREE.IcosahedronGeometry(3.4, 3);
      wGroup.add(new THREE.Mesh(ico, wMat));
      wGroup.add(new THREE.Points(ico, pMat));
      let wSpeed = 1.0;
      document.getElementById('wireSpeed').addEventListener('input', e => {
        wSpeed = +e.target.value;
        document.getElementById('wireSpeedVal').textContent = wSpeed.toFixed(1) + 'x';
      });
      document.getElementById('wireColor').addEventListener('input', e => {
        wMat.color.set(e.target.value);
        document.getElementById('wireColorVal').textContent = e.target.value;
      });
      window.__setWireColor = (c1, c2) => { wMat.color.set(c1); pMat.color.set(c2); };
      window.setWireMat = m => {
        if (m === 'holo') window.__setWireColor('#a855f7', '#38bdf8');
        if (m === 'glass') window.__setWireColor('#38bdf8', '#bae6fd');
        if (m === 'chrome') window.__setWireColor('#f8fafc', '#94a3b8');
        if (m === 'emerald') window.__setWireColor('#34d399', '#6ee7b7');
      };
      addEventListener('resize', () => {
        if (!stage.clientWidth || !stage.clientHeight) return;
        wCam.aspect = stage.clientWidth / stage.clientHeight;
        wCam.updateProjectionMatrix();
        wRend.setSize(stage.clientWidth, stage.clientHeight);
      });
      (function loop() {
        requestAnimationFrame(loop);
        wGroup.rotation.y += 0.005 * wSpeed + (pxNorm * 0.002);
        wGroup.rotation.x += 0.0025 * wSpeed;
        wRend.render(wScene, wCam);
      })();
    })();

    // Main Hero: Three.js + GSAP ScrollTrigger Morphing 3D Pyramid -> Black Diamond
    (function initCrystalStage() {
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const SEG = 40, D_SIDES = 10, P_SIDES = 4;
      const canvas = document.getElementById('crystalCanvas');
      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
      renderer.setClearColor(0x000000, 0);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(30, innerWidth / Math.max(1, innerHeight), 0.1, 100);
      camera.position.set(0, 0, 7.6);
      const group = new THREE.Group();
      scene.add(group);

      const u = {
        time: { value: 0 }, spin: { value: 0.45 }, tilt: { value: 0.24 },
        lift: { value: 0 }, flash: { value: 0 }, morph: { value: 0 }, globalAlpha: { value: 1 },
        uPrimary: { value: colorState.p },
        uSecondary: { value: colorState.s },
        uHighlight: { value: colorState.h }
      };

      // Exact matching topology for razor-sharp 4-sided pyramid <-> 10-faceted black diamond
      const polyR = (ang, sides, R, ph) => {
        const sec = Math.PI * 2 / sides;
        const w = (((ang + ph) % sec) + sec) % sec - sec / 2;
        return (R * Math.cos(Math.PI / sides)) / Math.cos(w);
      };
      const dRing = (n, R, y, ph, poly) => Array.from({ length: n }, (_, i) => {
        const a = i / n * Math.PI * 2, r = poly ? polyR(a, D_SIDES, R, ph) : R;
        return [Math.sin(a) * r, y, Math.cos(a) * r];
      });
      const pRing = (n, y) => {
        const t = Math.max(0.002, (1.22 - y) / 2.10), R = 1.48 * t;
        return Array.from({ length: n }, (_, i) => {
          const a = i / n * Math.PI * 2, r = polyR(a, P_SIDES, R, 0);
          return [Math.sin(a) * r, y, Math.cos(a) * r];
        });
      };
      const faceN = (a, b, c, rc) => {
        const e = [b[0]-a[0], b[1]-a[1], b[2]-a[2]], f = [c[0]-a[0], c[1]-a[1], c[2]-a[2]];
        const n = [e[1]*f[2]-e[2]*f[1], e[2]*f[0]-e[0]*f[2], e[0]*f[1]-e[1]*f[0]];
        const len = Math.hypot(n[0], n[1], n[2]) || 1;
        const s = (n[0]*((a[0]+b[0]+c[0])/3-rc[0]) + n[1]*((a[1]+b[1]+c[1])/3-rc[1]) + n[2]*((a[2]+b[2]+c[2])/3-rc[2])) < 0 ? -1 : 1;
        return [n[0]/len*s, n[1]/len*s, n[2]/len*s];
      };
      const dPos = [], dNor = [], pPos = [], pNor = [], bary = [], kind = [];
      const tri = (da, db, dc, pa, pb, pc, k) => {
        const dn = faceN(da, db, dc, [0,0,0]), pn = faceN(pa, pb, pc, [0,-0.25,0]);
        [da, db, dc].forEach((v, i) => { dPos.push(...v); dNor.push(...dn); bary.push(+(i===0), +(i===1), +(i===2)); kind.push(k); });
        [pa, pb, pc].forEach(v => { pPos.push(...v); pNor.push(...pn); });
      };
      const band = (dT, dB, pT, pB, k) => {
        for (let i = 0; i < SEG; i++) {
          const j = (i + 1) % SEG;
          tri(dT[i], dB[i], dT[j], pT[i], pB[i], pT[j], k);
          tri(dT[j], dB[i], dB[j], pT[j], pB[i], pB[j], k);
        }
      };
      const dT = dRing(SEG, 0.68, 0.56, 0, false), dC = dRing(SEG, 1.02, 0.43, Math.PI/D_SIDES, true);
      const dG = dRing(SEG, 1.34, 0.06, 0, true), dL = dRing(SEG, 0.80, -0.48, Math.PI/D_SIDES, true);
      const pT = pRing(SEG, 1.212), pC = pRing(SEG, 0.6), pG = pRing(SEG, -0.14), pL = pRing(SEG, -0.88);
      for (let i = 0; i < SEG; i++) { const j = (i + 1) % SEG; tri([0,0.56,0], dT[i], dT[j], [0,1.22,0], pT[i], pT[j], 1); }
      band(dT, dC, pT, pC, 0); band(dC, dG, pC, pG, 0); band(dG, dL, pG, pL, 2);
      for (let i = 0; i < SEG; i++) { const j = (i + 1) % SEG; tri(dL[i], [0,-1.1,0], dL[j], pL[i], [0,-0.88,0], pL[j], 2); }

      const common = 'uniform float time,spin,tilt,lift,flash,morph,globalAlpha;uniform vec3 uPrimary,uSecondary,uHighlight;' +
        'vec3 rotY(vec3 p,float a){return vec3(cos(a)*p.x+sin(a)*p.z,p.y,-sin(a)*p.x+cos(a)*p.z);}' +
        'vec3 rotX(vec3 p,float a){return vec3(p.x,cos(a)*p.y-sin(a)*p.z,sin(a)*p.y+cos(a)*p.z);}' +
        'float hash(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.55);}';

      const cg = new THREE.BufferGeometry();
      cg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(dPos), 3));
      cg.setAttribute('aNormal', new THREE.BufferAttribute(new Float32Array(dNor), 3));
      cg.setAttribute('aPyrPos', new THREE.BufferAttribute(new Float32Array(pPos), 3));
      cg.setAttribute('aPyrNor', new THREE.BufferAttribute(new Float32Array(pNor), 3));
      cg.setAttribute('aBary', new THREE.BufferAttribute(new Float32Array(bary), 3));
      cg.setAttribute('aKind', new THREE.BufferAttribute(new Float32Array(kind), 1));
      cg.setIndex([...Array(dPos.length / 3).keys()]);

      const crystal = new THREE.Mesh(cg, new THREE.ShaderMaterial({
        uniforms: u, transparent: true, depthWrite: true, side: THREE.DoubleSide,
        vertexShader: common + 'attribute vec3 aNormal,aPyrPos,aPyrNor,aBary;attribute float aKind;varying vec3 vN,vW,vO,vB;varying float vK;void main(){vec3 lp=mix(aPyrPos,position,morph);vec3 ln=normalize(mix(aPyrNor,aNormal,morph));vO=lp;vB=aBary;vK=aKind;vec3 p=rotY(lp,spin);p.y+=lift;p=rotX(p,tilt);vN=normalize(rotX(rotY(ln,spin),tilt));vW=p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);}',
        fragmentShader: common +
          'varying vec3 vN,vW,vO,vB;varying float vK;' +
          'vec3 studio(vec3 r){vec3 c=mix(vec3(0.015,0.012,0.05),vec3(0.075,0.065,0.19),smoothstep(-0.3,0.9,r.y));' +
          'c+=mix(vec3(0.8,0.9,1.0),uHighlight,0.48)*pow(max(dot(r,normalize(vec3(-0.75,0.55,0.45))),0.0),8.0)*0.9;' +
          'c+=mix(vec3(0.95,0.94,1.0),uSecondary,0.35)*pow(max(dot(r,normalize(vec3(0.1,0.9,-0.45))),0.0),14.0);' +
          'c+=mix(uSecondary,uHighlight,0.55)*pow(max(dot(r,normalize(vec3(0.9,0.25,0.25))),0.0),20.0)*0.78;' +
          'c+=mix(uPrimary,uSecondary,0.2)*pow(max(dot(r,normalize(vec3(0.2,-0.8,0.5))),0.0),5.5)*0.85;return c;}' +
          'void main(){vec3 n=normalize(vN),v=normalize(vec3(0.0,0.0,6.0)-vW),r=reflect(-v,n);float fres=pow(1.0-max(dot(n,v),0.0),3.0);' +
          'vec3 col=studio(r)*(0.82+fres*1.2);float tr=smoothstep(0.35,0.92,morph);float isT=(vK>0.5&&vK<1.5)?tr:0.0;' +
          'float ang=atan(vO.x,vO.z);float pe=clamp(max(1.0-smoothstep(0.0,0.06,abs(sin(2.0*ang))),1.0-smoothstep(0.0,0.08,abs(vO.y+0.88))),0.0,1.0);' +
          'float de=1.0-smoothstep(0.0,0.028,min(vB.x,min(vB.y,vB.z)));float em=mix(pe,de*0.65,morph);float low=smoothstep(0.45,-0.82,vO.y);' +
          'col+=em*mix(mix(vec3(0.55,0.68,1.0),uHighlight,0.72),mix(uPrimary,uHighlight,0.2),low)*(0.55+low*0.9+flash*1.4);' +
          'vec3 ins=vO+rotY(rotX(refract(-v,n,0.65),-tilt),-spin)*0.28;float h=hash(floor(ins*13.0));' +
          'float ds=smoothstep(0.48,0.05,length(fract(ins*13.0)-0.5));float tw=0.45+0.55*sin(time*2.6+h*60.0);' +
          'col+=mix(uPrimary,uHighlight,step(0.5,fract(h*17.3)))*step(0.9-flash*0.14,h)*ds*tw*(0.72+low+flash*2.2);' +
          'float vn=abs(sin(ins.x*7.0+sin(ins.y*5.0)*2.0+ins.z*4.0));col+=mix(uSecondary,uPrimary,low)*smoothstep(0.085,0.0,vn)*(0.28+low*0.8+flash*0.6);' +
          'col+=mix(uSecondary,uPrimary,0.55)*low*low*0.34+mix(uHighlight,uPrimary,low)*fres*0.42;' +
          'if(isT>0.01){float sh=smoothstep(-0.95,0.48,vO.z*cos(spin)-vO.x*sin(spin)+(vO.x*cos(spin)+vO.z*sin(spin))*0.8);' +
          'vec3 mc=mix(mix(vec3(0.92,0.96,1.0),uHighlight,0.25),mix(vec3(0.14,0.12,0.32),uSecondary,0.32),sh);' +
          'mc+=uPrimary*pow(max(dot(r,normalize(vec3(-0.3,0.6,0.7))),0.0),16.0)*(0.3+flash*0.7);col=mix(col,mc,isT);}' +
          'gl_FragColor=vec4(col,globalAlpha);}'
      }));
      crystal.renderOrder = 1; crystal.frustumCulled = false; group.add(crystal);

      const fg = new THREE.BufferGeometry(), F = -1.24, S = 4.6;
      fg.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-S,F,-S, S,F,-S, S,F,S, -S,F,-S, S,F,S, -S,F,S]), 3));
      fg.setIndex([0,1,2,3,4,5]);
      const floor = new THREE.Mesh(fg, new THREE.ShaderMaterial({
        uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide,
        vertexShader: common + 'varying vec3 vO;void main(){vO=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(rotX(position,tilt),1.0);}',
        fragmentShader: common + 'varying vec3 vO;void main(){vec2 p=vO.xz;float d=length(p);vec2 gp=p-vec2(0.0,0.35);float gc=exp(-dot(gp,gp)*1.9);float rd=mix(max(abs(p.x),abs(p.y)),d,morph);float rp=exp(-pow(abs(rd-1.55)*4.5,2.0))*(0.38+flash*0.45);vec3 col=mix(uPrimary,uHighlight,smoothstep(0.25,1.6,d))*(gc*(0.58-lift*0.45+flash*0.6)+rp)+uSecondary*exp(-dot(p,p)*0.55)*0.22;gl_FragColor=vec4(col,(gc*0.55+rp*0.65+(1.0-smoothstep(1.2,3.9,d))*0.16)*globalAlpha);}'
      }));
      floor.renderOrder = 0; floor.frustumCulled = false; group.add(floor);

      // GSAP Scroll-Choreography Proxy State
      const choreo = { xRatio: 0.24, yRatio: -0.02, scale: 1.08, morph: 0, tilt: 0.24, alpha: 1, scrollSpin: 0 };
      const motion = { speed: calm ? 0.06 : 0.24 };

      function buildGsapTimelines() {
        if (!window.gsap || !window.ScrollTrigger) return;
        gsap.registerPlugin(ScrollTrigger);

        // Top scroll progress bar
        gsap.to('#topProgress', {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: true }
        });

        // Hero entrance stagger
        gsap.from('.hero-stagger', {
          y: 28, opacity: 0, duration: 0.85, stagger: 0.09, ease: 'power3.out'
        });

        // Floating ambient crystal entrance & bob
        if (!calm) {
          gsap.from(crystal.scale, { x: 0, y: 0, z: 0, duration: 1.5, ease: 'back.out(1.6)' });
          gsap.to(u.lift, { value: 0.085, duration: 2.2, ease: 'sine.inOut', yoyo: true, repeat: -1 });
        }

        // Scroll-choreographed Pyramid (RIGHT) -> Black Diamond (LEFT) -> Video Lab (RIGHT) -> Fade into Showcase
        const tl = gsap.timeline({
          defaults: { ease: 'power2.inOut' },
          scrollTrigger: { trigger: 'main', start: 'top top', end: 'bottom bottom', scrub: 1.1 }
        });

        tl.to(choreo, { xRatio: -0.25, yRatio: 0.0, scale: 1.14, morph: 1, tilt: 0.30, scrollSpin: Math.PI * 2.2, duration: 0.32 })
          .to(choreo, { xRatio: 0.30, yRatio: 0.02, scale: 0.88, morph: 1, tilt: 0.22, scrollSpin: Math.PI * 3.8, duration: 0.28 })
          .to(choreo, { xRatio: 0.0, yRatio: 0.06, scale: 0.78, morph: 0.55, tilt: 0.35, alpha: 0.24, scrollSpin: Math.PI * 4.7, duration: 0.20 })
          .to(choreo, { xRatio: 0.0, yRatio: 0.14, scale: 0.65, morph: 1, tilt: 0.38, alpha: 0.0, scrollSpin: Math.PI * 5.2, duration: 0.20 });

        // Section reveal parallax animations
        gsap.from('#storyContent', {
          x: 50, opacity: 0, duration: 0.9, ease: 'power3.out',
          scrollTrigger: { trigger: '#diamond-story', start: 'top 72%', toggleActions: 'play none none reverse' }
        });
        gsap.from('#videoContent', {
          x: -44, opacity: 0, duration: 0.9, ease: 'power3.out',
          scrollTrigger: { trigger: '#video-lab', start: 'top 72%', toggleActions: 'play none none reverse' }
        });
        gsap.utils.toArray('.reveal-up').forEach(el => {
          gsap.from(el, {
            y: 36, opacity: 0, duration: 0.75, ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 84%', toggleActions: 'play none none reverse' }
          });
        });

        // Subtle ambient floating crystal embers
        if (!calm) {
          for (let i = 0; i < 14; i++) {
            const s = document.body.appendChild(document.createElement('span'));
            s.className = 'ember';
            const col = i % 2 === 0 ? activePreset.highlight : activePreset.primary;
            s.style.background = col;
            s.style.boxShadow = '0 0 10px 2px ' + col;
            gsap.set(s, {
              x: gsap.utils.random(0, innerWidth),
              y: gsap.utils.random(innerHeight * 0.25, innerHeight),
              scale: gsap.utils.random(0.6, 1.5)
            });
            gsap.timeline({ repeat: -1, delay: gsap.utils.random(0, 4) })
              .to(s, { opacity: 0.75, duration: 1.4 })
              .to(s, { y: '-=80', x: '+=' + gsap.utils.random(-35, 35), duration: 4.2, ease: 'none' }, 0)
              .to(s, { opacity: 0, duration: 1.4 }, 2.8);
          }
        }
      }
      buildGsapTimelines();

      function resize() {
        renderer.setSize(innerWidth, innerHeight, false);
        camera.aspect = innerWidth / Math.max(1, innerHeight);
        camera.updateProjectionMatrix();
        if (window.ScrollTrigger) ScrollTrigger.refresh();
      }
      addEventListener('resize', resize); resize();

      // Drag-to-spin & Tap-to-sparkle anywhere near the crystal (never blocks buttons/cards)
      let dragging = false, lastX = 0, moved = 0, vel = 0, manualSpin = 0, idleSpin = 0.45;
      const skip = el => el && el.closest && el.closest('button,a,input,label,select,textarea');
      function sparkle() {
        if (window.gsap) {
          gsap.fromTo(u.flash, { value: 1 }, { value: 0, duration: 1.35, ease: 'power2.out', overwrite: true });
          gsap.fromTo(motion, { speed: 4.2 }, { speed: calm ? 0.06 : 0.24, duration: 1.9, ease: 'power3.out', overwrite: true });
        }
      }
      addEventListener('pointerdown', e => {
        if (skip(e.target) || choreo.alpha < 0.25) return;
        const vh = 2 * Math.tan(camera.fov * Math.PI / 360) * camera.position.z;
        const vw = vh * camera.aspect;
        const sx = (0.5 + group.position.x / vw) * innerWidth;
        const sy = (0.5 - group.position.y / vh) * innerHeight;
        if (Math.hypot(e.clientX - sx, e.clientY - sy) <= Math.min(innerWidth, innerHeight) * 0.26 * choreo.scale) {
          dragging = true; lastX = e.clientX; moved = vel = 0;
        }
      });
      addEventListener('pointermove', e => {
        if (!dragging) return;
        const dx = e.clientX - lastX; lastX = e.clientX; moved += Math.abs(dx);
        manualSpin += dx * 0.011; vel = dx * 0.011;
      }, { passive: true });
      addEventListener('pointerup', () => {
        if (!dragging) return;
        dragging = false; if (moved < 6) sparkle();
      });
      addEventListener('keydown', e => {
        if (skip(e.target)) return;
        if (e.key === 'ArrowLeft') vel = -0.09;
        if (e.key === 'ArrowRight') vel = 0.09;
      });

      let last = performance.now();
      (function frame(now = last) {
        const dt = Math.min((now - last) / 1000, 0.05); last = now;
        const desk = innerWidth >= 1024;
        const vh = 2 * Math.tan(camera.fov * Math.PI / 360) * camera.position.z;
        const vw = vh * camera.aspect;
        const tx = (desk ? choreo.xRatio * vw : 0) + (desk && !calm ? pxNorm * 0.22 : 0);
        const ty = (desk ? choreo.yRatio * vh : 0.16 * vh) + (desk && !calm ? -pyNorm * 0.14 : 0);
        const damp = 1 - Math.exp(-8 * dt);
        group.position.x += (tx - group.position.x) * damp;
        group.position.y += (ty - group.position.y) * damp;
        const sc = desk ? choreo.scale : Math.max(0.55, choreo.scale * 0.62);
        group.scale.setScalar(sc);
        const visAlpha = desk ? choreo.alpha : Math.max(0, (1 - Math.min(1, scrollY / (innerHeight * 1.1))) * 0.42);
        group.visible = visAlpha > 0.015;

        if (!dragging) {
          idleSpin += motion.speed * dt;
          manualSpin += vel;
          vel *= Math.pow(0.92, dt * 60);
        }
        u.time.value = now / 1000;
        u.spin.value = idleSpin + manualSpin + choreo.scrollSpin;
        u.tilt.value = choreo.tilt + (calm ? 0 : -pyNorm * 0.07);
        u.morph.value = choreo.morph;
        u.globalAlpha.value = visAlpha;
        renderer.render(scene, camera);
        requestAnimationFrame(frame);
      })();
    })();

    window.downloadSelf = function() {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob(['<!DOCTYPE html>\\n' + document.documentElement.outerHTML], { type: 'text/html' }));
      a.download = 'gloss-3d-gsap-threejs.html';
      a.click();
    };
  </script>
</body>
</html>`;

  return html
    .replaceAll('__PRIMARY__', primary)
    .replaceAll('__SECONDARY__', secondary)
    .replaceAll('__HIGHLIGHT__', highlight);
}

export function triggerHtmlDownload(theme?: ExportThemeColors) {
  const content = generateStandaloneHtml(theme);
  const blob = new Blob([content], { type: 'text/html' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'gloss-3d-gsap-threejs.html';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}
