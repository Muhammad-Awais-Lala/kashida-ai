
import React, { useState } from 'react';
import { Download, Maximize, Layers, Repeat } from 'lucide-react';
import { GeneratedPattern } from '../types';

interface PreviewDisplayProps {
  pattern: GeneratedPattern | null;
  isGenerating: boolean;
}

const PreviewDisplay: React.FC<PreviewDisplayProps> = ({ pattern, isGenerating }) => {
  const [isPreviewTiled, setIsPreviewTiled] = useState(false);

  if (isGenerating) {
    return (
      <div className="w-full aspect-square bg-gray-50 rounded-2xl flex flex-col items-center justify-center border-2 border-dashed border-gray-200">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600 mb-4"></div>
        <p className="text-amber-800 font-medium italic">Weaving your cultural masterpiece...</p>
        <p className="text-xs text-gray-400 mt-2">Connecting to heritage engine</p>
      </div>
    );
  }

  if (!pattern) {
    return (
      <div className="w-full aspect-square bg-gray-50 rounded-2xl flex flex-col items-center justify-center border-2 border-dashed border-gray-200 p-8 text-center">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
          <Layers className="text-gray-400" />
        </div>
        <h3 className="text-lg font-serif font-semibold text-gray-800">No Design Generated Yet</h3>
        <p className="text-sm text-gray-500 mt-2 max-w-xs">
          Select your cultural heritage preferences on the left and click "Generate Textile Pattern" to see the magic.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="relative group">
        <div 
          className={`w-full aspect-square rounded-2xl overflow-hidden shadow-2xl transition-all duration-700 ${
            isPreviewTiled ? 'scale-100' : 'scale-100'
          }`}
          style={isPreviewTiled ? {
            backgroundImage: `url(${pattern.imageUrl})`,
            backgroundSize: '33.33%',
            backgroundRepeat: 'repeat'
          } : {}}
        >
          {!isPreviewTiled && (
            <img 
              src={pattern.imageUrl} 
              alt="Generated textile pattern" 
              className="w-full h-full object-cover"
            />
          )}
        </div>

        {/* Action Overlay */}
        <div className="absolute top-4 right-4 flex flex-col gap-2">
           <button 
            onClick={() => setIsPreviewTiled(!isPreviewTiled)}
            className="p-3 bg-white/90 backdrop-blur rounded-full shadow-lg hover:bg-white text-amber-900 transition-colors"
            title="Toggle Seamless Repeat"
          >
            <Repeat className={`w-5 h-5 ${isPreviewTiled ? 'text-amber-600' : ''}`} />
          </button>
          <a 
            href={pattern.imageUrl} 
            download={`kashida-${pattern.motif.toLowerCase()}.png`}
            className="p-3 bg-white/90 backdrop-blur rounded-full shadow-lg hover:bg-white text-amber-900 transition-colors"
          >
            <Download className="w-5 h-5" />
          </a>
        </div>

        <div className="absolute bottom-4 left-4 right-4">
            <div className="bg-white/90 backdrop-blur-sm p-3 rounded-xl shadow-lg border border-white/20">
                <span className="text-xs font-bold text-amber-800 uppercase tracking-widest">{pattern.culture} • {pattern.motif}</span>
                <p className="text-[10px] text-gray-600 truncate mt-1">{pattern.prompt}</p>
            </div>
        </div>
      </div>

      <div className="flex items-center justify-between px-2">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-green-500"></div>
          <span className="text-xs font-semibold text-gray-500">PRINT READY (300 DPI)</span>
        </div>
        <button 
          onClick={() => setIsPreviewTiled(!isPreviewTiled)}
          className="text-xs font-bold text-amber-700 hover:text-amber-900 flex items-center gap-1"
        >
          {isPreviewTiled ? 'VIEW ORIGINAL SCALE' : 'PREVIEW AS SEAMLESS FABRIC'}
          <Maximize className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
};

export default PreviewDisplay;
