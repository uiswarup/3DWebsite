import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import * as Icons from 'lucide-react';
import { soundFX } from '../utils/sound';

interface GlossyCardProps {
  title: string;
  subtitle: string;
  description: string;
  iconName: string;
  badge?: string;
  lightingColor?: string;
  className?: string;
}

export const GlossyCard: React.FC<GlossyCardProps> = ({
  title,
  subtitle,
  description,
  iconName,
  badge,
  lightingColor = '#ec4899',
  className = ''
}) => {
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });
  const [isHovered, setIsHovered] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  // Get dynamic Icon component safely
  const IconComponent = (Icons as unknown as Record<string, React.FC<{ className?: string }>>)[iconName] || Icons.Sparkles;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setMousePos({ x, y });
  };

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => {
        setIsHovered(true);
        soundFX.playHover();
      }}
      onMouseLeave={() => setIsHovered(false)}
      whileHover={{ y: -8, scale: 1.02 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className={`relative rounded-3xl p-0.5 bg-gradient-to-b from-white/20 via-white/5 to-white/10 backdrop-blur-3xl shadow-2xl shadow-pink-500/10 transition-all duration-300 group overflow-hidden ${className}`}
    >
      {/* Specular Ray Follower Layer */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none -z-10"
        style={{
          background: `radial-gradient(circle 200px at ${mousePos.x}% ${mousePos.y}%, ${lightingColor}50, transparent 80%)`
        }}
      />

      {/* Frosted Reflection Sweep Bar */}
      <div
        className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/15 to-transparent pointer-events-none opacity-50 group-hover:opacity-100 transition-opacity"
      />

      {/* Card Content Interior */}
      <div className="relative h-full rounded-[22px] bg-[#0c0c24]/85 backdrop-blur-2xl p-6 border border-white/15 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="w-11 h-11 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-pink-400 shadow-lg shadow-pink-500/15 group-hover:scale-110 group-hover:text-cyan-300 transition-all">
              <IconComponent className="w-5 h-5" />
            </div>

            {badge && (
              <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest bg-white/5 border border-white/15 text-cyan-400 group-hover:border-pink-400/50 group-hover:text-pink-300 transition-colors">
                {badge}
              </span>
            )}
          </div>

          <h3 className="text-lg font-bold text-white group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-pink-300 group-hover:to-cyan-300 transition-all">
            {title}
          </h3>
          <p className="text-xs font-semibold text-pink-400/90 mt-0.5 mb-2">{subtitle}</p>
          <p className="text-xs text-white/60 leading-relaxed font-normal">{description}</p>
        </div>

        {/* Bottom Interactive Specular Indicator */}
        <div className="mt-6 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-white/50">
          <span className="flex items-center gap-1.5">
            <span className={`w-1.5 h-1.5 rounded-full ${isHovered ? 'bg-pink-400 animate-ping' : 'bg-white/30'}`} />
            {isHovered ? 'Reflecting Light Ray' : 'Hover to Reflect'}
          </span>
          <span className="font-mono text-xs font-bold text-white/40 group-hover:text-cyan-400 transition-colors">
            FROST-V2
          </span>
        </div>
      </div>
    </motion.div>
  );
};

