
import React, { useState, useRef, useEffect } from 'react';
import { Palette, Check, ChevronDown } from 'lucide-react';
import { ColorPalette } from '../types';

interface PaletteSelectorProps {
  palettes: ColorPalette[];
  selectedPaletteName: string;
  onSelect: (name: string) => void;
}

const PaletteSelector: React.FC<PaletteSelectorProps> = ({ palettes, selectedPaletteName, onSelect }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const selectedPalette = palettes.find(p => p.name === selectedPaletteName) || palettes[0];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative w-full" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full bg-gray-50 border-2 border-transparent rounded-2xl px-5 py-4 flex items-center justify-between hover:bg-gray-100 transition-all focus:ring-4 focus:ring-amber-50 focus:border-amber-900 outline-none group"
      >
        <div className="flex flex-col items-start gap-1 text-left">
          <span className="text-[10px] font-black uppercase tracking-widest text-amber-900/60 leading-none">Selected Palette</span>
          <span className="text-xs font-bold uppercase tracking-widest text-gray-900">{selectedPalette.name}</span>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex -space-x-1.5">
            {selectedPalette.colors.map((color, i) => (
              <div 
                key={i} 
                className="w-5 h-5 rounded-full border-2 border-white shadow-sm" 
                style={{ backgroundColor: color }} 
              />
            ))}
          </div>
          <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
        </div>
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-3xl shadow-2xl border border-black/[0.05] overflow-hidden z-[100] animate-in fade-in slide-in-from-top-2 duration-200 backdrop-blur-xl bg-white/95">
          <div className="max-h-[320px] overflow-y-auto custom-scrollbar p-2">
            {palettes.map((palette) => {
              const isSelected = palette.name === selectedPaletteName;
              return (
                <button
                  key={palette.name}
                  onClick={() => {
                    onSelect(palette.name);
                    setIsOpen(false);
                  }}
                  className={`w-full p-4 rounded-2xl flex items-center justify-between transition-all group mb-1 ${
                    isSelected ? 'bg-amber-50' : 'hover:bg-gray-50'
                  }`}
                >
                  <div className="flex flex-col items-start gap-2">
                    <span className={`text-[11px] font-bold uppercase tracking-widest transition-colors ${
                      isSelected ? 'text-amber-900' : 'text-gray-700'
                    }`}>
                      {palette.name}
                    </span>
                    <div className="flex gap-1.5">
                      {palette.colors.map((color, i) => (
                        <div 
                          key={i} 
                          className="w-4 h-4 rounded-full border border-black/5" 
                          style={{ backgroundColor: color }} 
                        />
                      ))}
                    </div>
                  </div>
                  {isSelected && (
                    <div className="bg-amber-900 p-1 rounded-full shadow-lg shadow-amber-900/20">
                      <Check className="w-3 h-3 text-white" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default PaletteSelector;
