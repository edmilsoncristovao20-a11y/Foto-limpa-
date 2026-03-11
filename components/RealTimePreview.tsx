
import React from 'react';
import { LightingConfig, CameraConfig } from '../types';

interface RealTimePreviewProps {
  lighting: LightingConfig;
  camera: CameraConfig;
}

export const RealTimePreview: React.FC<RealTimePreviewProps> = ({ lighting, camera }) => {
  // Mapping lighting colors to hex
  const colorMap: Record<string, string> = {
    'natural': '#ffffff',
    'fria (azul)': '#60a5fa',
    'quente (dourada)': '#fbbf24',
    'neon': '#f472b6',
    'sunset': '#fb923c'
  };

  // Mapping camera angles to CSS rotations
  const angleMap: Record<string, string> = {
    'nível do olho': 'rotateX(0deg) rotateY(0deg)',
    'ângulo baixo': 'rotateX(-25deg) rotateY(0deg)',
    'ângulo alto': 'rotateX(25deg) rotateY(0deg)',
    'vista aérea': 'rotateX(60deg) rotateY(0deg)',
    'macro': 'rotateX(0deg) rotateY(0deg) scale(1.5)'
  };

  // Mapping lighting directions to light position
  const dirMap: Record<string, string> = {
    'frontal': 'inset 0 0 50px rgba(255,255,255,0.5)',
    'lateral': 'inset -40px 0 60px -20px',
    'superior': 'inset 0 40px 60px -20px',
    'contra-luz': 'inset 0 0 20px 5px rgba(255,255,255,0.2), 0 0 40px',
    'estúdio': 'inset 20px 20px 60px -10px'
  };

  const lightColor = colorMap[lighting.color] || '#ffffff';
  const intensityFactor = lighting.intensity / 100;
  
  const sphereStyle: React.CSSProperties = {
    width: '120px',
    height: '120px',
    borderRadius: '50%',
    backgroundColor: '#334155',
    transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
    transform: `${angleMap[camera.angle]} scale(${camera.zoom === 'close-up' ? 1.4 : camera.zoom === 'amplo' ? 0.7 : 1})`,
    boxShadow: `${dirMap[lighting.direction]} ${lightColor}`,
    opacity: 0.5 + (intensityFactor * 0.5),
    position: 'relative',
    perspective: camera.fov === 'grande angular' ? '200px' : camera.fov === 'olho de peixe' ? '100px' : 'none'
  };

  return (
    <div className="w-full h-48 bg-slate-900/50 rounded-2xl flex items-center justify-center overflow-hidden border border-slate-700/30 relative mb-6 group">
      <div className="absolute top-2 left-3 flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Preview em Tempo Real</span>
      </div>
      
      {/* 3D Scene Container */}
      <div className="relative flex items-center justify-center" style={{ perspective: '800px' }}>
        {/* Shadow floor */}
        <div className="absolute -bottom-10 w-32 h-8 bg-black/40 blur-xl rounded-[100%]" />
        
        {/* The 3D Proxy Object */}
        <div style={sphereStyle}>
          {/* Internal reflection */}
          <div className="absolute inset-2 rounded-full bg-white/5 border border-white/10" />
        </div>
      </div>

      {/* Grid overlay for perspective feel */}
      <div className="absolute inset-0 opacity-10 pointer-events-none" 
        style={{ 
          backgroundImage: 'radial-gradient(circle, #475569 1px, transparent 1px)', 
          backgroundSize: '20px 20px' 
        }} 
      />
    </div>
  );
};
