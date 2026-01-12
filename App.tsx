
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Sparkles, 
  Palette, 
  Info,
  RefreshCcw,
  Languages,
  Scissors,
  Grid3X3,
  Dna,
  History,
  Crown,
  Maximize2,
  BookOpen,
  FolderPlus,
  Trash2,
  Database,
  CloudDownload,
  CheckCircle2,
  HardDrive,
  DownloadCloud,
  Layers
} from 'lucide-react';
import { Culture, Motif, GeneratedPattern, GenerationConfig } from './types';
import { MOTIFS, PALETTES, HERITAGE_DATASETS } from './constants';
import { generateTextilePattern } from './services/gemini';
import MotifCard from './components/MotifCard';
import PreviewDisplay from './components/PreviewDisplay';
import PaletteSelector from './components/PaletteSelector';

const STORAGE_KEY = 'kashida_artisan_database_v1';

function App() {
  const [loading, setLoading] = useState(false);
  const [culture, setCulture] = useState<Culture>(Culture.FUSION);
  const [selectedMotifIds, setSelectedMotifIds] = useState<string[]>(['fusion_design_1']);
  const [selectedPalette, setSelectedPalette] = useState(PALETTES[0].name);
  const [complexity, setComplexity] = useState<'Simple' | 'Medium' | 'Intricate'>('Intricate');
  const [repeatType, setRepeatType] = useState<'Grid' | 'Half-Drop' | 'Brick'>('Grid');
  
  const [customMotifs, setCustomMotifs] = useState<Motif[]>([]);
  const [syncProgress, setSyncProgress] = useState<{current: number, total: number} | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [currentPattern, setCurrentPattern] = useState<GeneratedPattern | null>(null);
  const [history, setHistory] = useState<GeneratedPattern[]>([]);

  // Initialize Database from Local Storage
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setCustomMotifs(parsed);
        }
      } catch (e) {
        console.error("Artisan Database Integrity Error:", e);
      }
    }
  }, []);

  // Persist Database Changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(customMotifs));
  }, [customMotifs]);

  // Combined Dataset Filter Logic
  const filteredMotifs = useMemo(() => {
    const base = culture === Culture.FUSION 
      ? MOTIFS.filter(m => m.culture === Culture.FUSION)
      : MOTIFS.filter(m => m.culture === culture);
    
    const relevantCustom = customMotifs.filter(m => 
      culture === Culture.FUSION || m.culture === culture
    );
    
    return [...relevantCustom, ...base];
  }, [culture, customMotifs]);

  useEffect(() => {
    // Reset selection if the current ones are no longer valid for the culture
    const validIds = selectedMotifIds.filter(id => 
      filteredMotifs.some(m => m.id === id) || 
      (culture === Culture.FUSION && [...MOTIFS, ...customMotifs].some(m => m.id === id))
    );
    
    if (validIds.length === 0) {
      setSelectedMotifIds(filteredMotifs[0] ? [filteredMotifs[0].id] : []);
    } else {
      setSelectedMotifIds(validIds);
    }
  }, [culture]);

  const toggleMotifSelection = (id: string) => {
    setSelectedMotifIds(prev => {
      // If signature design selected, make it exclusive
      if (id.startsWith('fusion_design_')) return [id];
      
      // If we are selecting a standard motif and previously had a signature, clear it
      const filtered = prev.filter(p => !p.startsWith('fusion_design_'));
      
      if (filtered.includes(id)) {
        return filtered.filter(p => p !== id);
      } else {
        // Limit to 4 for best synthesis results
        if (filtered.length >= 4) return [...filtered.slice(1), id];
        return [...filtered, id];
      }
    });
  };

  // Database Synchronization Engine
  const syncHeritageArchive = async (targetId?: string) => {
    const targets = targetId ? [targetId] : Object.keys(HERITAGE_DATASETS);
    const totalImages = targets.reduce((acc, key) => acc + (HERITAGE_DATASETS[key]?.length || 0), 0);
    
    setSyncProgress({ current: 0, total: totalImages });
    let processedCount = 0;
    const batchMotifs: Motif[] = [];

    try {
      for (const motifKey of targets) {
        const urls = HERITAGE_DATASETS[motifKey] || [];
        const sourceMotif = MOTIFS.find(m => m.id === motifKey);

        for (let i = 0; i < urls.length; i++) {
          const url = urls[i];
          const res = await fetch(url);
          const blob = await res.blob();
          const base64 = await new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.readAsDataURL(blob);
          });

          batchMotifs.push({
            id: `db_${motifKey}_ref_${i}_${Date.now()}`,
            name: `${sourceMotif?.name || motifKey} Ref #${i + 1}`,
            description: `Official heritage reference for ${sourceMotif?.name || motifKey}.`,
            culture: sourceMotif?.culture || Culture.PAKISTAN,
            previewUrl: url,
            imageData: base64,
            isCustom: true
          });

          processedCount++;
          setSyncProgress({ current: processedCount, total: totalImages });
        }
      }

      setCustomMotifs(prev => {
        const existingNames = new Set(prev.map(p => p.name));
        const uniqueNew = batchMotifs.filter(m => !existingNames.has(m.name));
        return [...uniqueNew, ...prev];
      });

    } catch (e) {
      console.error("Database Sync Error:", e);
      alert("Heritage sync failed.");
    } finally {
      setTimeout(() => setSyncProgress(null), 1000);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file: File) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        const newMotif: Motif = {
          id: `usr_${Math.random().toString(36).substr(2, 9)}`,
          name: file.name.split('.')[0],
          description: `User sample: ${file.name}.`,
          culture: culture === Culture.FUSION ? Culture.PAKISTAN : culture,
          previewUrl: base64,
          imageData: base64,
          isCustom: true
        };
        setCustomMotifs(prev => [newMotif, ...prev]);
      };
      reader.readAsDataURL(file);
    });
  };

  // Add: removeCustomMotif function to fix the "Cannot find name 'removeCustomMotif'" error
  const removeCustomMotif = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setCustomMotifs(prev => prev.filter(m => m.id !== id));
    setSelectedMotifIds(prev => prev.filter(p => p !== id));
  };

  const wipeDatabase = () => {
    if (confirm("Permanently delete the local artisan database?")) {
      setCustomMotifs([]);
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  const handleGenerate = async () => {
    if (selectedMotifIds.length === 0) {
      alert("Please select at least one motif.");
      return;
    }
    setLoading(true);
    try {
      const config: GenerationConfig = {
        culture,
        motifIds: selectedMotifIds,
        colorPalette: selectedPalette,
        complexity,
        repeatType,
        customMotifs: customMotifs 
      };

      const imageUrl = await generateTextilePattern(config);
      
      const motifNames = selectedMotifIds.map(id => [...MOTIFS, ...customMotifs].find(m => m.id === id)?.name || 'Unknown').join(' & ');
      const newPattern: GeneratedPattern = {
        id: Math.random().toString(36).substr(2, 9),
        imageUrl,
        prompt: `Artisan ${culture} synthesis of ${motifNames}.`,
        culture,
        motif: motifNames,
        timestamp: Date.now()
      };

      setCurrentPattern(newPattern);
      setHistory(prev => [newPattern, ...prev]);
    } catch (error) {
      console.error('Synthesis Error:', error);
      alert(error instanceof Error ? error.message : 'An error occurred during motif synthesis.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fcfcf9] text-[#1a1a1a]">
      {/* Navigation */}
      <nav className="border-b border-black/5 px-6 py-4 flex justify-between items-center bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="bg-amber-900 p-2 rounded-lg shadow-md shadow-amber-900/20">
            <Scissors className="text-white w-5 h-5" />
          </div>
          <span className="font-serif text-xl font-bold tracking-tight text-amber-950">Kashida AI</span>
        </div>
        
        <div className="flex items-center gap-4">
           {syncProgress && (
             <div className="hidden md:flex items-center gap-3 px-4 py-2 bg-amber-50 rounded-full border border-amber-200">
               <RefreshCcw className="w-3 h-3 text-amber-600 animate-spin" />
               <span className="text-[9px] font-black uppercase tracking-widest text-amber-900">
                 Archiving: {Math.round((syncProgress.current / syncProgress.total) * 100)}%
               </span>
             </div>
           )}
           <button 
             onClick={() => syncHeritageArchive()}
             disabled={!!syncProgress}
             className="hidden md:flex items-center gap-2 bg-amber-100 hover:bg-amber-200 text-amber-950 px-5 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all"
           >
             <DownloadCloud className="w-4 h-4" /> Global Archive Sync
           </button>
           <button className="bg-black text-white px-6 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest hover:bg-amber-950 transition-all shadow-lg shadow-black/10">
             Master Access
           </button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-6 lg:p-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          <div className="lg:col-span-7 space-y-12">
            <header className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 px-3 py-1 bg-amber-950 text-white rounded-full text-[8px] font-black uppercase tracking-[0.25em]">
                  <HardDrive className="w-2.5 h-2.5" /> Artisan Intelligence Active
                </div>
                <div className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">
                  {selectedMotifIds.length} Motifs in Synthesis
                </div>
              </div>
              <h2 className="text-4xl md:text-6xl font-serif font-bold leading-tight">
                Cultural <span className="text-amber-900">Synthesis</span>
              </h2>
              <p className="text-gray-500 max-w-xl text-sm leading-relaxed font-medium text-balance">
                Kashida AI enables multi-motif synthesis. Select multiple ancestral samples (up to 4) to create a "Silk Road" fusion that blends structure and ornament.
              </p>
            </header>

            <section className="bg-white p-8 rounded-[2.5rem] shadow-2xl shadow-black/[0.03] border border-black/[0.03] space-y-12">
              
              <div className="space-y-6">
                <label className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.25em] text-gray-400">
                  <Languages className="w-3.5 h-3.5" /> Studio Mode
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {Object.values(Culture).map((c) => (
                    <button
                      key={c}
                      onClick={() => setCulture(c)}
                      className={`py-4 rounded-2xl text-[10px] font-bold uppercase tracking-[0.2em] transition-all border-2 ${
                        culture === c 
                        ? 'bg-amber-950 border-amber-950 text-white shadow-xl shadow-amber-950/20' 
                        : 'bg-white border-gray-100 text-gray-400 hover:border-amber-200 hover:text-amber-900'
                      }`}
                    >
                      {c} Studio
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-8">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <label className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.25em] text-gray-400">
                    <Dna className="w-3.5 h-3.5" /> Motif Selection (Multi-Select Enabled)
                  </label>
                  <div className="flex gap-2">
                    <input type="file" ref={fileInputRef} className="hidden" multiple accept="image/*" onChange={handleFileUpload} />
                    <button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 rounded-full border border-gray-200 text-[9px] font-bold text-gray-600 uppercase tracking-tighter hover:bg-amber-50">
                      <FolderPlus className="w-3 h-3" /> Manual Add
                    </button>
                    {customMotifs.length > 0 && (
                      <button onClick={wipeDatabase} className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 rounded-full border border-red-100 text-[9px] font-bold text-red-600 uppercase tracking-tighter hover:bg-red-100">
                        <Trash2 className="w-3 h-3" /> Purge DB
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-3 xl:grid-cols-4 gap-4 lg:gap-6 pr-1">
                  {filteredMotifs.length === 0 && (
                    <div className="col-span-full py-24 text-center border-2 border-dashed border-gray-100 rounded-[2.5rem] bg-gray-50/20">
                      <Database className="w-12 h-12 text-gray-200 mx-auto mb-4" />
                      <p className="text-[10px] font-black text-gray-300 uppercase tracking-[0.4em]">Database Voids</p>
                      <button onClick={() => syncHeritageArchive()} className="mt-6 px-6 py-3 bg-amber-900/10 text-amber-900 rounded-full text-[9px] font-black uppercase tracking-widest hover:bg-amber-900 hover:text-white transition-all">
                        Sync Global Archive
                      </button>
                    </div>
                  )}

                  {filteredMotifs.map(motif => (
                    <div key={motif.id} className="relative group">
                      <MotifCard 
                        motif={motif}
                        isSelected={selectedMotifIds.includes(motif.id)}
                        onSelect={toggleMotifSelection}
                      />
                      {motif.isCustom && (
                        <button 
                          onClick={(e) => { e.stopPropagation(); removeCustomMotif(motif.id, e); }}
                          className="absolute -top-2 -right-2 bg-red-500 text-white p-1.5 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity z-[60]"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-10 pt-4">
                 <div className="space-y-4">
                    <label className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.25em] text-gray-400">
                      <Palette className="w-3.5 h-3.5" /> Artisan Palette
                    </label>
                    <PaletteSelector palettes={PALETTES} selectedPaletteName={selectedPalette} onSelect={setSelectedPalette} />
                 </div>

                 <div className="space-y-4">
                    <label className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.25em] text-gray-400">
                      <Grid3X3 className="w-3.5 h-3.5" /> Repeat Logic
                    </label>
                    <div className="flex gap-2 p-1.5 bg-gray-50 rounded-2xl">
                      {(['Grid', 'Half-Drop', 'Brick'] as const).map(type => (
                        <button
                          key={type}
                          onClick={() => setRepeatType(type)}
                          className={`flex-1 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${
                            repeatType === type ? 'bg-white text-amber-950 shadow-sm ring-1 ring-black/5' : 'text-gray-400 hover:text-amber-800'
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                 </div>
              </div>

              <button
                onClick={handleGenerate}
                disabled={loading || selectedMotifIds.length === 0}
                className="w-full bg-amber-950 text-white py-8 rounded-3xl font-black uppercase tracking-[0.4em] text-xs flex items-center justify-center gap-6 hover:bg-black transition-all shadow-2xl shadow-amber-950/20 active:scale-[0.98]"
              >
                {loading ? (
                  <>
                    <RefreshCcw className="w-5 h-5 animate-spin" /> Synthesizing Heritage...
                  </>
                ) : (
                  <>
                    Synthesize Design
                    <Sparkles className="w-5 h-5 group-hover:animate-pulse" />
                  </>
                )}
              </button>
            </section>
          </div>

          <div className="lg:col-span-5 space-y-12">
            <section className="sticky top-32">
              <div className="mb-8">
                <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] text-gray-400 flex items-center gap-2">
                  <RefreshCcw className="w-3.5 h-3.5" /> Studio Preview
                </h3>
              </div>
              <PreviewDisplay pattern={currentPattern} isGenerating={loading} />
              
              {history.length > 0 && (
                <div className="mt-16 space-y-8">
                  <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] text-gray-400 flex items-center gap-2">
                    <History className="w-3.5 h-3.5" /> Archive
                  </h3>
                  <div className="grid grid-cols-4 gap-4">
                    {history.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => setCurrentPattern(item)}
                        className={`aspect-square rounded-2xl overflow-hidden border-2 transition-all ${
                          currentPattern?.id === item.id ? 'border-amber-600 scale-[1.05] shadow-xl' : 'border-transparent hover:border-amber-200'
                        }`}
                      >
                        <img src={item.imageUrl} alt="Archive" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
