
import React from 'react';
import { StylePreset } from '../types';

interface StyleCardProps {
  style: StylePreset;
  isActive: boolean;
  onClick: () => void;
}

export const StyleCard: React.FC<StyleCardProps> = ({ style, isActive, onClick }) => {
  return (
    <button
      onClick={onClick}
      className={`relative flex-shrink-0 w-28 h-40 rounded-2xl overflow-hidden transition-all duration-300 transform ${
        isActive ? 'ring-4 ring-blue-500 scale-105' : 'opacity-70 hover:opacity-100 hover:scale-102'
      }`}
    >
      <img
        src={style.thumbnail}
        alt={style.name}
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex flex-col justify-end p-2 text-left">
        <span className="text-[10px] font-bold text-white uppercase tracking-wider">{style.name}</span>
      </div>
    </button>
  );
};
