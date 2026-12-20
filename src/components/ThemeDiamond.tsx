import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface ThemeDiamondProps {
  primaryColor: string;
  secondaryColor: string;
  highlightColor: string;
  /** Optional external callback fired whenever user triggers a sparkle */
  onSparkle?: () => void;
}

const SEGMENTS = 40; // Divisible by both 4 (sharp square pyramid) and 10 (10-faceted diamond)
const DIAMOND_SIDES = 10;
const PYRAMID_SIDES = 4;
const BASE_IDLE_SPEED = 0.24;

type Vec3 = [number, number, number];

function polygonRadius(angle: number, sides: number, circumRadius: number, phase = 0): number {
  const sector = (Math.PI * 2) / sides;
  const wrapped = (((angle + phase) % sector) + sector) % sector - sector / 2;
  return (circumRadius * Math.cos(Math.PI / sides)) / Math.cos(wrapped);
}

function makeDiamondRing(count: number, radius: number, y: number, phase: number, polygonal: boolean): Vec3[] {
  return Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2;
    const r = polygonal ? polygonRadius(a, DIAMOND_SIDES, radius, phase) : radius;
    return [Math.sin(a) * r, y, Math.cos(a) * r];
  });
}

function makePyramidRing(count: number, y: number): Vec3[] {
  const apexY = 1.22;
  const baseY = -0.88;
  const baseCircumRadius = 1.48;
  const t = Math.max(0.002, (apexY - y) / (apexY - baseY));
  const R = baseCircumRadius * t;
  return Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2;
    const r = polygonRadius(a, PYRAMID_SIDES, R, 0);
    return [Math.sin(a) * r, y, Math.cos(a) * r];
  });
}

function computeFaceNormal(a: Vec3, b: Vec3, c: Vec3, refCenter: Vec3 = [0, 0, 0]): Vec3 {
  const e: Vec3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const f: Vec3 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  let n: Vec3 = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
  const len = Math.hypot(n[0], n[1], n[2]) || 1;
  const cx = (a[0] + b[0] + c[0]) / 3 - refCenter[0];
  const cy = (a[1] + b[1] + c[1]) / 3 - refCenter[1];
  const cz = (a[2] + b[2] + c[2]) / 3 - refCenter[2];
  const dot = n[0] * cx + n[1] * cy + n[2] * cz;
  const sign = dot < 0 ? -1 : 1;
  return [(n[0] / len) * sign, (n[1] / len) * sign, (n[2] / len) * sign];
}

function buildMorphGeometryBuffers() {
  const dPos: number[] = [];
  const dNor: number[] = [];
  const pPos: number[] = [];
  const pNor: number[] = [];
  const bary: number[] = [];
  const kind: number[] = [];

  const pushTri = (
    da: Vec3,
    db: Vec3,
    dc: Vec3,
    pa: Vec3,
    pb: Vec3,
    pc: Vec3,
    k: number
  ) => {
    const dn = computeFaceNormal(da, db, dc, [0, 0, 0]);
    const pn = computeFaceNormal(pa, pb, pc, [0, -0.25, 0]);

    const dVerts = [da, db, dc];
    const pVerts = [pa, pb, pc];
    for (let i = 0; i < 3; i++) {
      dPos.push(dVerts[i][0], dVerts[i][1], dVerts[i][2]);
      dNor.push(dn[0], dn[1], dn[2]);
      pPos.push(pVerts[i][0], pVerts[i][1], pVerts[i][2]);
      pNor.push(pn[0], pn[1], pn[2]);
      bary.push(i === 0 ? 1 : 0, i === 1 ? 1 : 0, i === 2 ? 1 : 0);
      kind.push(k);
    }
  };

  // Diamond rings (identical 40-vertex angular layout)
  const dTable = makeDiamondRing(SEGMENTS, 0.68, 0.56, 0, false);
  const dCrown = makeDiamondRing(SEGMENTS, 1.02, 0.43, Math.PI / DIAMOND_SIDES, true);
  const dGirdle = makeDiamondRing(SEGMENTS, 1.34, 0.06, 0, true);
  const dLower = makeDiamondRing(SEGMENTS, 0.8, -0.48, Math.PI / DIAMOND_SIDES, true);
  const dTableCenter: Vec3 = [0, 0.56, 0];
  const dCulet: Vec3 = [0, -1.1, 0];

  // Pyramid rings (matching 40-vertex topology, sharp 4-sided crystal pyramid)
  const pApex: Vec3 = [0, 1.22, 0];
  const pTable = makePyramidRing(SEGMENTS, 1.212);
  const pCrown = makePyramidRing(SEGMENTS, 0.6);
  const pGirdle = makePyramidRing(SEGMENTS, -0.14);
  const pLower = makePyramidRing(SEGMENTS, -0.88);
  const pBaseCenter: Vec3 = [0, -0.88, 0];

  // Band helper connecting two equal-length rings seamlessly
  const connectBand = (
    dTop: Vec3[],
    dBot: Vec3[],
    pTop: Vec3[],
    pBot: Vec3[],
    k: number
  ) => {
    for (let i = 0; i < SEGMENTS; i++) {
      const next = (i + 1) % SEGMENTS;
      pushTri(dTop[i], dBot[i], dTop[next], pTop[i], pBot[i], pTop[next], k);
      pushTri(dTop[next], dBot[i], dBot[next], pTop[next], pBot[i], pBot[next], k);
    }
  };

  // Top cap: diamond mirror table <-> pyramid razor apex
  for (let i = 0; i < SEGMENTS; i++) {
    const next = (i + 1) % SEGMENTS;
    pushTri(dTableCenter, dTable[i], dTable[next], pApex, pTable[i], pTable[next], 1);
  }
  connectBand(dTable, dCrown, pTable, pCrown, 0);
  connectBand(dCrown, dGirdle, pCrown, pGirdle, 0);
  connectBand(dGirdle, dLower, pGirdle, pLower, 2);
  // Bottom cap: diamond pavilion culet <-> pyramid flat square base
  for (let i = 0; i < SEGMENTS; i++) {
    const next = (i + 1) % SEGMENTS;
    pushTri(dLower[i], dCulet, dLower[next], pLower[i], pBaseCenter, pLower[next], 2);
  }

  return { dPos, dNor, pPos, pNor, bary, kind };
}

const COMMON_GLSL = `
  uniform float time, spin, tilt, lift, flash, morph, globalAlpha;
  uniform vec3 uPrimary, uSecondary, uHighlight;
  vec3 rotY(vec3 p, float a){ return vec3(cos(a)*p.x + sin(a)*p.z, p.y, -sin(a)*p.x + cos(a)*p.z); }
  vec3 rotX(vec3 p, float a){ return vec3(p.x, cos(a)*p.y - sin(a)*p.z, sin(a)*p.y + cos(a)*p.z); }
  float hash(vec3 p){ return fract(sin(dot(p, vec3(12.99, 78.23, 37.72))) * 43758.55); }
`;

const CRYSTAL_VERT = `
  ${COMMON_GLSL}
  attribute vec3 aNormal, aPyrPos, aPyrNor, aBary;
  attribute float aKind;
  varying vec3 vN, vW, vO, vB;
  varying float vK;
  void main(){
    // Morph seamlessly from razor-sharp 4-sided pyramid (morph=0) to 10-sided black diamond (morph=1)
    vec3 localPos = mix(aPyrPos, position, morph);
    vec3 localNor = normalize(mix(aPyrNor, aNormal, morph));
    vO = localPos;
    vB = aBary;
    vK = aKind;
    vec3 p = rotY(localPos, spin);
    p.y += lift;
    p = rotX(p, tilt);
    vN = normalize(rotX(rotY(localNor, spin), tilt));
    vW = p;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const CRYSTAL_FRAG = `
  ${COMMON_GLSL}
  varying vec3 vN, vW, vO, vB;
  varying float vK;

  vec3 studio(vec3 r){
    // Deep obsidian-indigo sky synced to #08081a
    vec3 c = mix(vec3(0.015, 0.012, 0.05), vec3(0.075, 0.065, 0.19), smoothstep(-0.3, 0.9, r.y));
    // Cool highlight softbox (top-left)
    c += mix(vec3(0.80, 0.90, 1.0), uHighlight, 0.48) * pow(max(dot(r, normalize(vec3(-0.75, 0.55, 0.45))), 0.0), 8.0) * 0.9;
    // Crisp overhead studio bar
    c += mix(vec3(0.95, 0.94, 1.0), uSecondary, 0.35) * pow(max(dot(r, normalize(vec3(0.1, 0.9, -0.45))), 0.0), 14.0) * 1.0;
    // Right rim specular strip
    c += mix(uSecondary, uHighlight, 0.55) * pow(max(dot(r, normalize(vec3(0.9, 0.25, 0.25))), 0.0), 20.0) * 0.78;
    // Radiant bottom bounce reflecting theme floor glow
    c += mix(uPrimary, uSecondary, 0.2) * pow(max(dot(r, normalize(vec3(0.2, -0.8, 0.5))), 0.0), 5.5) * 0.85;
    return c;
  }

  void main(){
    vec3 n = normalize(vN);
    vec3 v = normalize(vec3(0.0, 0.0, 6.0) - vW);
    vec3 r = reflect(-v, n);
    float fres = pow(1.0 - max(dot(n, v), 0.0), 3.0);
    vec3 col = studio(r) * (0.82 + fres * 1.2);

    // Table mirror factor reveals as pyramid morphs into diamond
    float tableReveal = smoothstep(0.35, 0.92, morph);
    float isTable = (vK > 0.5 && vK < 1.5) ? tableReveal : 0.0;

    // 1) Crisp 4-face pyramid ridge glow (clean monolithic edges when morph=0)
    float ang = atan(vO.x, vO.z);
    // Sharp corners occur at ang = 0, pi/2, pi, -pi/2 -> sin(2*ang) == 0
    float cornerLine = 1.0 - smoothstep(0.0, 0.06, abs(sin(2.0 * ang)));
    float baseRim = 1.0 - smoothstep(0.0, 0.08, abs(vO.y - (-0.88)));
    float pyrEdge = clamp(max(cornerLine, baseRim), 0.0, 1.0);

    // 2) Full diamond facet edge wireframe glow (when morph=1)
    float diaEdge = 1.0 - smoothstep(0.0, 0.028, min(vB.x, min(vB.y, vB.z)));
    float edgeMask = mix(pyrEdge, diaEdge * 0.65, morph);

    float low = smoothstep(0.45, -0.82, vO.y);
    vec3 topEdge = mix(vec3(0.55, 0.68, 1.0), uHighlight, 0.72);
    vec3 botEdge = mix(uPrimary, uHighlight, 0.2);
    col += edgeMask * mix(topEdge, botEdge, low) * (0.55 + low * 0.9 + flash * 1.4);

    // Internal sparkling crystal inclusions
    vec3 inside = vO + rotY(rotX(refract(-v, n, 0.65), -tilt), -spin) * 0.28;
    vec3 cell = floor(inside * 13.0);
    float h = hash(cell);
    float dotShape = smoothstep(0.48, 0.05, length(fract(inside * 13.0) - 0.5));
    float twinkle = 0.45 + 0.55 * sin(time * 2.6 + h * 60.0);
    vec3 fleckCol = mix(uPrimary, uHighlight, step(0.5, fract(h * 17.3)));
    col += fleckCol * step(0.90 - flash * 0.14, h) * dotShape * twinkle * (0.72 + low + flash * 2.2);

    // Internal luminous crystal veins
    float vein = abs(sin(inside.x * 7.0 + sin(inside.y * 5.0) * 2.0 + inside.z * 4.0));
    vec3 veinCol = mix(uSecondary, uPrimary, low);
    col += veinCol * smoothstep(0.085, 0.0, vein) * (0.28 + low * 0.8 + flash * 0.6);

    // Subtle energy core at center
    col += mix(uSecondary, uPrimary, 0.55) * low * low * 0.34;
    // Crisp frosted glass Fresnel rim
    col += mix(uHighlight, uPrimary, low) * fres * 0.42;

    // Polished silver-violet mirror table on top of diamond
    if (isTable > 0.01) {
      float sheen = smoothstep(-0.95, 0.48, vO.z*cos(spin) - vO.x*sin(spin) + (vO.x*cos(spin) + vO.z*sin(spin))*0.8);
      vec3 brightMir = mix(vec3(0.92, 0.96, 1.0), uHighlight, 0.25);
      vec3 darkMir = mix(vec3(0.14, 0.12, 0.32), uSecondary, 0.32);
      vec3 mirrorCol = mix(brightMir, darkMir, sheen);
      mirrorCol += uPrimary * pow(max(dot(r, normalize(vec3(-0.3, 0.6, 0.7))), 0.0), 16.0) * (0.3 + flash * 0.7);
      col = mix(col, mirrorCol, isTable);
    }

    gl_FragColor = vec4(col, globalAlpha);
  }
`;

const FLOOR_VERT = `
  ${COMMON_GLSL}
  varying vec3 vO;
  void main(){
    vO = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(rotX(position, tilt), 1.0);
  }
`;

const FLOOR_FRAG = `
  ${COMMON_GLSL}
  varying vec3 vO;
  void main(){
    vec2 p = vO.xz;
    float d = length(p);
    float grain = hash(floor(vec3(p * 34.0, 0.0)));
    vec2 gp = p - vec2(0.0, 0.35);
    float glowCore = exp(-dot(gp, gp) * 1.9);
    // Square-ish halo when pyramid, circular caustic halo when diamond
    float ringDist = mix(max(abs(p.x), abs(p.y)), d, morph);
    float ringPulse = exp(-pow(abs(ringDist - 1.55) * 4.5, 2.0)) * (0.38 + flash * 0.45);
    vec3 glowCol = mix(uPrimary, uHighlight, smoothstep(0.25, 1.6, d));
    vec3 col = glowCol * (glowCore * (0.58 - lift * 0.45 + flash * 0.6) + ringPulse);
    col += uSecondary * exp(-dot(p, p) * 0.55) * 0.22;
    col += step(0.985, grain) * uHighlight * 0.14 * (1.0 - smoothstep(1.2, 3.6, d));
    float alpha = (glowCore * 0.55 + ringPulse * 0.65 + (1.0 - smoothstep(1.2, 3.9, d)) * 0.16) * globalAlpha;
    gl_FragColor = vec4(col, alpha);
  }
`;

// Reusable module-scope math objects (zero GC in render loop)
const _targetPrimary = new THREE.Color();
const _targetSecondary = new THREE.Color();
const _targetHighlight = new THREE.Color();

interface Keyframe {
  scroll: number;
  x: number; // world X offset relative to camera frustum width ratio
  y: number;
  scale: number;
  morph: number; // 0 = sharp pyramid, 1 = 10-sided diamond
  tilt: number;
  alpha: number;
}

function getSectionCenterY(id: string): number | null {
  const el = document.getElementById(id);
  if (!el) return null;
  const rect = el.getBoundingClientRect();
  return window.scrollY + rect.top + rect.height * 0.5;
}

function computeScrollKeyframes(): Keyframe[] {
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
  const halfVh = window.innerHeight * 0.5;

  const toScroll = (id: string, fallback: number) => {
    const cy = getSectionCenterY(id);
    if (cy === null) return fallback;
    return clamp01((cy - halfVh) / maxScroll);
  };

  const sHero = 0;
  const sDiamond = toScroll('diamond-story', 0.28);
  const sVideo = toScroll('video-lab', 0.56);
  const sFeatures = toScroll('features', 0.78);
  const sShowcase = toScroll('showcase', 0.96);

  return [
    { scroll: sHero, x: 0.24, y: -0.02, scale: 1.08, morph: 0.0, tilt: 0.24, alpha: 1.0 },
    { scroll: sDiamond, x: -0.25, y: 0.0, scale: 1.12, morph: 1.0, tilt: 0.30, alpha: 1.0 },
    { scroll: sVideo, x: 0.30, y: 0.02, scale: 0.86, morph: 1.0, tilt: 0.22, alpha: 0.95 },
    { scroll: sFeatures, x: 0.0, y: 0.06, scale: 0.78, morph: 0.55, tilt: 0.35, alpha: 0.24 },
    { scroll: sShowcase, x: 0.0, y: 0.14, scale: 0.65, morph: 1.0, tilt: 0.38, alpha: 0.0 },
  ].sort((a, b) => a.scroll - b.scroll);
}

function smoothstep01(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

function sampleKeyframes(kfs: Keyframe[], s: number): Keyframe {
  if (s <= kfs[0].scroll) return kfs[0];
  const last = kfs[kfs.length - 1];
  if (s >= last.scroll) return last;

  for (let i = 0; i < kfs.length - 1; i++) {
    const a = kfs[i];
    const b = kfs[i + 1];
    if (s >= a.scroll && s <= b.scroll) {
      const span = Math.max(0.0001, b.scroll - a.scroll);
      const t = smoothstep01((s - a.scroll) / span);
      // Slight cinematic scale swell mid-flight between Hero Pyramid and Diamond
      const midArc = Math.sin(t * Math.PI) * 0.14;
      return {
        scroll: s,
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t + midArc * 0.22,
        scale: a.scale + (b.scale - a.scale) * t + midArc,
        morph: a.morph + (b.morph - a.morph) * t,
        tilt: a.tilt + (b.tilt - a.tilt) * t + midArc * 0.35,
        alpha: a.alpha + (b.alpha - a.alpha) * t,
      };
    }
  }
  return last;
}

function detectSoftwareGl(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export const ThemeDiamond: React.FC<ThemeDiamondProps> = ({
  primaryColor,
  secondaryColor,
  highlightColor,
  onSparkle,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const colorsRef = useRef({ primaryColor, secondaryColor, highlightColor });
  const sparkleCbRef = useRef(onSparkle);

  useEffect(() => {
    colorsRef.current = { primaryColor, secondaryColor, highlightColor };
  }, [primaryColor, secondaryColor, highlightColor]);

  useEffect(() => {
    sparkleCbRef.current = onSparkle;
  }, [onSparkle]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSoftwareGl = detectSoftwareGl();

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    camera.position.set(0, 0, 7.6);

    const uniforms = {
      time: { value: 0 },
      spin: { value: 0.45 },
      tilt: { value: 0.24 },
      lift: { value: 0 },
      flash: { value: 0 },
      morph: { value: 0 },
      globalAlpha: { value: 1 },
      uPrimary: { value: new THREE.Color(colorsRef.current.primaryColor) },
      uSecondary: { value: new THREE.Color(colorsRef.current.secondaryColor) },
      uHighlight: { value: new THREE.Color(colorsRef.current.highlightColor) },
    };

    const crystalGroup = new THREE.Group();
    scene.add(crystalGroup);

    const { dPos, dNor, pPos, pNor, bary, kind } = buildMorphGeometryBuffers();
    const crystalGeo = new THREE.BufferGeometry();
    crystalGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(dPos), 3));
    crystalGeo.setAttribute('aNormal', new THREE.BufferAttribute(new Float32Array(dNor), 3));
    crystalGeo.setAttribute('aPyrPos', new THREE.BufferAttribute(new Float32Array(pPos), 3));
    crystalGeo.setAttribute('aPyrNor', new THREE.BufferAttribute(new Float32Array(pNor), 3));
    crystalGeo.setAttribute('aBary', new THREE.BufferAttribute(new Float32Array(bary), 3));
    crystalGeo.setAttribute('aKind', new THREE.BufferAttribute(new Float32Array(kind), 1));
    crystalGeo.setIndex(Array.from({ length: dPos.length / 3 }, (_, i) => i));

    const crystalMat = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: CRYSTAL_VERT,
      fragmentShader: CRYSTAL_FRAG,
      transparent: true,
      depthWrite: true,
      side: THREE.DoubleSide,
    });
    const crystalMesh = new THREE.Mesh(crystalGeo, crystalMat);
    crystalMesh.renderOrder = 1;
    crystalMesh.frustumCulled = false;
    crystalGroup.add(crystalMesh);

    // Caustic glow floor beneath the morphing crystal
    const F = -1.24;
    const S = 4.6;
    const floorGeo = new THREE.BufferGeometry();
    floorGeo.setAttribute(
      'position',
      new THREE.BufferAttribute(
        new Float32Array([-S, F, -S, S, F, -S, S, F, S, -S, F, -S, S, F, S, -S, F, S]),
        3
      )
    );
    floorGeo.setIndex([0, 1, 2, 3, 4, 5]);
    const floorMat = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: FLOOR_VERT,
      fragmentShader: FLOOR_FRAG,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.renderOrder = 0;
    floorMesh.frustumCulled = false;
    crystalGroup.add(floorMesh);

    let viewWidth = window.innerWidth;
    let viewHeight = window.innerHeight;
    let keyframes = computeScrollKeyframes();

    const resize = () => {
      viewWidth = window.innerWidth;
      viewHeight = window.innerHeight;
      renderer.setSize(viewWidth, viewHeight, false);
      camera.aspect = viewWidth / Math.max(1, viewHeight);
      camera.updateProjectionMatrix();
      keyframes = computeScrollKeyframes();
    };
    window.addEventListener('resize', resize);
    resize();

    // Refresh section anchors shortly after mount (fonts/images settle)
    const anchorTimer = window.setTimeout(() => {
      keyframes = computeScrollKeyframes();
    }, 500);

    // Live smoothed choreography state
    const getScrollProgress = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      return Math.max(0, Math.min(1, window.scrollY / maxScroll));
    };

    let targetScroll = getScrollProgress();
    let currentScroll = targetScroll;
    let curX = 0;
    let curY = 0;
    let curScale = 1;
    let curMorph = 0;
    let curTilt = 0.24;
    let curAlpha = 1;

    // Interactive cursor parallax + drag-to-spin + tap-to-sparkle
    let pointerNormX = 0;
    let pointerNormY = 0;
    let dragging = false;
    let lastX = 0;
    let moved = 0;
    let dragVelocity = 0;
    let manualSpin = 0;
    let idleSpin = 0.45;
    let flashValue = 0;
    let spinBoost = 0;
    let introProgress = calm ? 1 : 0;

    // Compute crystal center in screen pixels so we only grab clicks near the gem
    const getCrystalScreenCenter = () => {
      const visibleH = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
      const visibleW = visibleH * camera.aspect;
      const sx = (0.5 + crystalGroup.position.x / visibleW) * viewWidth;
      const sy = (0.5 - crystalGroup.position.y / visibleH) * viewHeight;
      return { sx, sy };
    };

    const isInteractiveTarget = (target: EventTarget | null) => {
      if (!(target instanceof Element)) return false;
      return Boolean(target.closest('button, a, input, label, select, textarea, [role="button"]'));
    };

    const triggerSparkle = () => {
      flashValue = 1.0;
      spinBoost = calm ? 0.5 : 4.2;
      sparkleCbRef.current?.();
    };

    const onScroll = () => {
      targetScroll = getScrollProgress();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (isInteractiveTarget(e.target) || curAlpha < 0.25) return;
      const { sx, sy } = getCrystalScreenCenter();
      const dist = Math.hypot(e.clientX - sx, e.clientY - sy);
      const hitRadius = Math.min(viewWidth, viewHeight) * 0.26 * curScale;
      if (dist <= hitRadius) {
        dragging = true;
        lastX = e.clientX;
        moved = 0;
        dragVelocity = 0;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      pointerNormX = (e.clientX / Math.max(1, viewWidth)) * 2 - 1;
      pointerNormY = (e.clientY / Math.max(1, viewHeight)) * 2 - 1;
      if (!dragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      moved += Math.abs(dx);
      const ds = dx * 0.011;
      manualSpin += ds;
      dragVelocity = ds;
    };

    const onPointerUp = () => {
      if (!dragging) return;
      dragging = false;
      if (moved < 6) triggerSparkle();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (isInteractiveTarget(e.target)) return;
      if (e.key === 'ArrowLeft') dragVelocity = -0.09;
      if (e.key === 'ArrowRight') dragVelocity = 0.09;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    window.addEventListener('keydown', onKeyDown);

    // Initialize to starting scroll keyframe immediately (no jump on load)
    const initialKf = sampleKeyframes(keyframes, targetScroll);
    const isDesktopInit = viewWidth >= 1024;
    const initVisH = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
    const initVisW = initVisH * camera.aspect;
    curX = isDesktopInit ? initialKf.x * initVisW : 0;
    curY = initialKf.y * initVisH;
    curScale = isDesktopInit ? initialKf.scale : initialKf.scale * 0.62;
    curMorph = initialKf.morph;
    curTilt = initialKf.tilt;
    curAlpha = isDesktopInit ? initialKf.alpha : Math.max(0.0, initialKf.alpha * (1 - targetScroll * 1.4));

    let disposed = false;
    let frameId = 0;
    let lastTime = performance.now();

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext();
      if ('fenceSync' in gl) {
        const gl2 = gl as WebGL2RenderingContext;
        const sync = gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl2.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl2.deleteSync(sync);
            return;
          }
          const state = sync && gl2.getSyncParameter(sync, gl2.SYNC_STATUS);
          if (state === gl2.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl2.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      // Refresh theme uniforms smoothly
      _targetPrimary.set(colorsRef.current.primaryColor);
      _targetSecondary.set(colorsRef.current.secondaryColor);
      _targetHighlight.set(colorsRef.current.highlightColor);
      const colorDamp = 1 - Math.exp(-6 * dt);
      uniforms.uPrimary.value.lerp(_targetPrimary, colorDamp);
      uniforms.uSecondary.value.lerp(_targetSecondary, colorDamp);
      uniforms.uHighlight.value.lerp(_targetHighlight, colorDamp);

      // Smoothly damp scroll choreography
      const isDesktop = viewWidth >= 1024;
      const sDamp = 1 - Math.exp(-7 * dt);
      currentScroll += (targetScroll - currentScroll) * sDamp;

      const kf = sampleKeyframes(keyframes, currentScroll);
      const visH = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
      const visW = visH * camera.aspect;

      // Subtle cursor parallax drift for premium depth
      const pxDrift = isDesktop && !calm ? pointerNormX * 0.24 : 0;
      const pyDrift = isDesktop && !calm ? -pointerNormY * 0.16 : 0;

      const targetX = (isDesktop ? kf.x * visW : 0) + pxDrift;
      const targetY = (isDesktop ? kf.y * visH : 0.22 * visH * (1 - currentScroll * 1.6)) + pyDrift;
      const targetScale = isDesktop ? kf.scale : Math.max(0.55, kf.scale * 0.62);
      const targetMorph = kf.morph;
      const targetTilt = kf.tilt + (calm ? 0 : -pointerNormY * 0.08);
      const targetAlpha = isDesktop
        ? kf.alpha
        : Math.max(0, (1 - Math.min(1, currentScroll * 1.6)) * 0.42);

      const moveDamp = 1 - Math.exp(-6.5 * dt);
      curX += (targetX - curX) * moveDamp;
      curY += (targetY - curY) * moveDamp;
      curScale += (targetScale - curScale) * moveDamp;
      curMorph += (targetMorph - curMorph) * moveDamp;
      curTilt += (targetTilt - curTilt) * moveDamp;
      curAlpha += (targetAlpha - curAlpha) * moveDamp;

      // Entrance pop-in scale
      let introMul = 1;
      if (introProgress < 1) {
        introProgress = Math.min(1, introProgress + dt * 1.1);
        const c1 = 1.70158;
        const c3 = c1 + 1;
        introMul = Math.max(0.01, 1 + c3 * Math.pow(introProgress - 1, 3) + c1 * Math.pow(introProgress - 1, 2));
      }

      crystalGroup.position.set(curX, curY, 0);
      crystalGroup.scale.setScalar(curScale * introMul);

      // Hide renderer draw work when faded out at bottom showcase
      crystalGroup.visible = curAlpha > 0.015;

      // Idle spin + scroll-driven 2.5 full rotations + drag momentum + sparkle burst
      if (!dragging) {
        idleSpin += ((calm ? 0.06 : BASE_IDLE_SPEED) + spinBoost) * dt;
        manualSpin += dragVelocity;
        dragVelocity *= Math.pow(0.92, dt * 60);
      }
      spinBoost *= Math.pow(0.95, dt * 60);
      flashValue = THREE.MathUtils.damp(flashValue, 0, 2.5, dt);

      const scrollSpin = currentScroll * Math.PI * 5.0;
      uniforms.time.value = now / 1000;
      uniforms.spin.value = idleSpin + manualSpin + scrollSpin;
      uniforms.tilt.value = curTilt;
      uniforms.lift.value = calm ? 0 : Math.sin(now * 0.0014) * 0.08;
      uniforms.flash.value = flashValue;
      uniforms.morph.value = curMorph;
      uniforms.globalAlpha.value = curAlpha;

      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = window.requestAnimationFrame(tick);
    };

    if (isSoftwareGl) tick();
    else frameId = window.requestAnimationFrame(tick);

    return () => {
      disposed = true;
      window.clearTimeout(anchorTimer);
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('keydown', onKeyDown);
      crystalGeo.dispose();
      crystalMat.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="fixed inset-0 z-[15] pointer-events-none overflow-hidden"
    >
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
};
