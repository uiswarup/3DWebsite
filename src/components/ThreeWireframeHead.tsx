import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { Wireframe3DConfig, LightingConfig } from '../types';

interface ThreeWireframeHeadProps {
  config: Wireframe3DConfig;
  lighting: LightingConfig;
  mousePos: { x: number; y: number };
  scrollY: number;
  className?: string;
}

export const ThreeWireframeHead: React.FC<ThreeWireframeHeadProps> = ({
  config,
  lighting,
  mousePos,
  scrollY,
  className = ''
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const headGroupRef = useRef<THREE.Group | null>(null);
  const wireframeMeshRef = useRef<THREE.LineSegments | null>(null);
  const particlesRef = useRef<THREE.Points | null>(null);
  const pointLightRef = useRef<THREE.PointLight | null>(null);
  const pointLight2Ref = useRef<THREE.PointLight | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      1000
    );
    camera.position.z = 18;

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Lighting in 3D Scene
    const ambientLight = new THREE.AmbientLight(lighting.ambientColor, 0.8);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(lighting.pointLightColor, 3, 50);
    pointLight.position.set(10, 10, 10);
    scene.add(pointLight);
    pointLightRef.current = pointLight;

    const pointLight2 = new THREE.PointLight(lighting.cursorLightColor, 2, 40);
    pointLight2.position.set(-10, -5, 10);
    scene.add(pointLight2);
    pointLight2Ref.current = pointLight2;

    // Head Group
    const headGroup = new THREE.Group();
    scene.add(headGroup);
    headGroupRef.current = headGroup;

    // Procedural Head-like Wireframe Geometry
    // We create a parametric head mesh combining modified sphere, ellipsoid, and jaw shaping
    const geometry = new THREE.BufferGeometry();
    const vertices: number[] = [];
    const indices: number[] = [];
    const pointPositions: number[] = [];

    const uSegments = 36;
    const vSegments = 44;

    for (let i = 0; i <= vSegments; i++) {
      const v = i / vSegments;
      const phi = v * Math.PI; // 0 to PI

      for (let j = 0; j <= uSegments; j++) {
        const u = j / uSegments;
        const theta = u * Math.PI * 2; // 0 to 2PI

        // Base head shape transformations
        let rx = 3.2;
        let ry = 4.4;
        let rz = 3.6;

        // Taper for jawline and forehead
        const yBase = ry * Math.cos(phi);
        if (yBase < -1.0) {
          // Narrow down for jaw & chin
          const jawFactor = 1 - Math.abs(yBase + 1) * 0.18;
          rx *= Math.max(0.4, jawFactor);
          rz *= Math.max(0.5, jawFactor);
        } else if (yBase > 2.0) {
          // Smooth forehead dome
          rx *= 0.95;
        }

        // Facial contour adjustments (Nose bridge, eye indent, cheekbones)
        const zFront = rz * Math.sin(phi) * Math.cos(theta);
        let x = rx * Math.sin(phi) * Math.sin(theta);
        let y = yBase;
        let z = zFront;

        // Front face details (when facing z > 0)
        if (z > 0) {
          // Nose bridge protrusion
          if (Math.abs(x) < 0.8 && y > -1.2 && y < 0.8) {
            z += Math.cos((x / 0.8) * Math.PI * 0.5) * 0.6 * Math.exp(-Math.abs(y) * 0.8);
          }
          // Cheekbone flare
          if (Math.abs(x) > 1.2 && y > -0.8 && y < 0.8) {
            z += 0.3 * Math.sin((Math.abs(x) / 3.2) * Math.PI);
          }
          // Eye socket indent
          if (Math.abs(x) > 0.5 && Math.abs(x) < 1.8 && y > 0.3 && y < 1.4) {
            z -= 0.35 * Math.sin(((Math.abs(x) - 0.5) / 1.3) * Math.PI);
          }
        }

        vertices.push(x, y, z);
        pointPositions.push(x, y, z);
      }
    }

    // Connect wireframe grid indices
    for (let i = 0; i < vSegments; i++) {
      for (let j = 0; j < uSegments; j++) {
        const first = i * (uSegments + 1) + j;
        const second = first + uSegments + 1;

        // Horizontal line
        indices.push(first, first + 1);
        // Vertical line
        indices.push(first, second);
        // Diagonal cross line for cyber lattice
        if ((i + j) % 2 === 0) {
          indices.push(first, second + 1);
        }
      }
    }

    geometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(vertices, 3)
    );
    geometry.setIndex(indices);

    // Line material for wireframe
    const lineMaterial = new THREE.LineBasicMaterial({
      color: new THREE.Color(config.wireColor),
      transparent: true,
      opacity: 0.75,
      linewidth: 1
    });

    const wireframeMesh = new THREE.LineSegments(geometry, lineMaterial);
    headGroup.add(wireframeMesh);
    wireframeMeshRef.current = wireframeMesh;

    // Glowing Particle Nodes on Vertices
    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(pointPositions, 3)
    );

    const particleMaterial = new THREE.PointsMaterial({
      color: new THREE.Color(config.accentColor),
      size: 0.14,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending
    });

    const particles = new THREE.Points(particleGeometry, particleMaterial);
    headGroup.add(particles);
    particlesRef.current = particles;

    // Inner glowing core sphere
    const coreGeo = new THREE.IcosahedronGeometry(2.2, 2);
    const coreMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(config.accentColor),
      wireframe: true,
      transparent: true,
      opacity: 0.2,
      blending: THREE.AdditiveBlending
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    headGroup.add(coreMesh);

    // Initial positioning
    headGroup.rotation.y = -Math.PI * 0.15; // Slightly turned like in user video

    // Animation Loop
    let animationFrameId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      const elapsedTime = clock.getElapsedTime();

      if (headGroupRef.current) {
        // Smooth idle rotation + cursor tracking
        const targetRotY = (mousePos.x - 0.5) * 0.8 + scrollY * 0.0008;
        const targetRotX = (mousePos.y - 0.5) * 0.5;

        headGroupRef.current.rotation.y += (targetRotY - headGroupRef.current.rotation.y) * 0.05;
        headGroupRef.current.rotation.x += (targetRotX - headGroupRef.current.rotation.x) * 0.05;

        // Subtle organic breathing oscillation
        headGroupRef.current.position.y = Math.sin(elapsedTime * 1.5) * 0.2;
        headGroupRef.current.position.z = Math.cos(elapsedTime * 1.2) * 0.15;

        // Inner core rotation
        coreMesh.rotation.y = elapsedTime * 0.4;
        coreMesh.rotation.x = elapsedTime * 0.2;
      }

      // Update lights based on cursor position
      if (pointLightRef.current && pointLight2Ref.current) {
        pointLightRef.current.position.x = (mousePos.x - 0.5) * 30;
        pointLightRef.current.position.y = (0.5 - mousePos.y) * 30;
        pointLight2Ref.current.position.z = 10 + Math.sin(elapsedTime * 2) * 5;
      }

      renderer.render(scene, camera);
    };

    animate();

    // Resize Handler
    const handleResize = () => {
      if (!container || !rendererRef.current) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      rendererRef.current.setSize(container.clientWidth, container.clientHeight);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
      if (rendererRef.current && rendererRef.current.domElement) {
        container.removeChild(rendererRef.current.domElement);
      }
      geometry.dispose();
      lineMaterial.dispose();
      particleGeometry.dispose();
      particleMaterial.dispose();
      coreGeo.dispose();
      coreMat.dispose();
      renderer.dispose();
    };
  }, []);

  // Update Wireframe Color & Light colors dynamically on prop change
  useEffect(() => {
    if (wireframeMeshRef.current) {
      (wireframeMeshRef.current.material as THREE.LineBasicMaterial).color.set(config.wireColor);
    }
    if (particlesRef.current) {
      (particlesRef.current.material as THREE.PointsMaterial).color.set(config.accentColor);
    }
    if (pointLightRef.current) {
      pointLightRef.current.color.set(lighting.pointLightColor);
    }
    if (pointLight2Ref.current) {
      pointLight2Ref.current.color.set(lighting.cursorLightColor);
    }
  }, [config.wireColor, config.accentColor, lighting.pointLightColor, lighting.cursorLightColor]);

  return (
    <div className={`relative w-full h-full flex items-center justify-center ${className}`}>
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
      
      {/* Glossy overlay light beam hint */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full bg-slate-900/60 backdrop-blur-md border border-white/10 text-xs text-slate-300 pointer-events-none flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
        Interactive 3D WebGL Mesh (Drag & Move Light)
      </div>
    </div>
  );
};
