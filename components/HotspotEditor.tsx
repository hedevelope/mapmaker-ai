import React, { useRef, useState, useEffect, MouseEvent } from 'react';
import { Hotspot, GeneratedImage, AVAILABLE_COLORS, AVAILABLE_ICONS } from '../types';
import { Plus, Trash2, Globe, Type, Copy, Keyboard, MousePointerClick, Palette, Info, Link as LinkIcon, MapPin, Star, ArrowRight, ShoppingBag, Video } from 'lucide-react';

interface HotspotEditorProps {
  image: GeneratedImage;
  hotspots: Hotspot[];
  setHotspots: React.Dispatch<React.SetStateAction<Hotspot[]>>;
  onNext: () => void;
  onBack: () => void;
}

const IconComponent = ({ name, className }: { name?: string, className?: string }) => {
    switch (name) {
        case 'info': return <Info className={className} />;
        case 'link': return <LinkIcon className={className} />;
        case 'map-pin': return <MapPin className={className} />;
        case 'star': return <Star className={className} />;
        case 'arrow-right': return <ArrowRight className={className} />;
        case 'shopping-bag': return <ShoppingBag className={className} />;
        case 'video': return <Video className={className} />;
        default: return null;
    }
};

export const HotspotEditor: React.FC<HotspotEditorProps> = ({ 
  image, 
  hotspots, 
  setHotspots,
  onNext,
  onBack
}) => {
  const imgRef = useRef<HTMLImageElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  
  // Track dragging state cleanly
  const dragRef = useRef<{
    active: boolean;
    type: 'move' | 'resize';
    id: string;
    handle?: string;
    startX: number;
    startY: number;
    initialHotspot: Hotspot;
    containerWidth: number;
    containerHeight: number;
  } | null>(null);

  // Used to prevent accidental creation of new hotspots after a drag event
  const isDraggingRef = useRef(false);
  const requestRef = useRef<number>();

  // Keyboard controls for nudging
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!selectedId) return;
      if ((e.target as HTMLElement).tagName === 'INPUT') return;

      const step = e.shiftKey ? 2 : 0.5;
      let dx = 0;
      let dy = 0;

      switch(e.key) {
        case 'ArrowUp': dy = -step; break;
        case 'ArrowDown': dy = step; break;
        case 'ArrowLeft': dx = -step; break;
        case 'ArrowRight': dx = step; break;
        case 'Delete':
        case 'Backspace':
            removeHotspot(selectedId);
            return;
        default: return;
      }

      e.preventDefault();
      
      setHotspots(prev => prev.map(h => {
        if (h.id === selectedId) {
            return {
                ...h,
                x: Math.max(0, Math.min(100, h.x + dx)),
                y: Math.max(0, Math.min(100, h.y + dy))
            };
        }
        return h;
      }));
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedId, setHotspots]);

  // Global mouse handlers
  useEffect(() => {
    const handleMouseMove = (e: globalThis.MouseEvent) => {
      if (!dragRef.current || !dragRef.current.active) return;
      
      e.preventDefault();
      isDraggingRef.current = true; // Mark that we are indeed moving things

      // Use requestAnimationFrame to throttle updates for smoothness
      if (requestRef.current) return;

      requestRef.current = requestAnimationFrame(() => {
        if (!dragRef.current) return;

        const { startX, startY, containerWidth, containerHeight, initialHotspot, type, handle, id } = dragRef.current;
        
        const deltaXPixels = e.clientX - startX;
        const deltaYPixels = e.clientY - startY;

        const deltaXPercent = (deltaXPixels / containerWidth) * 100;
        const deltaYPercent = (deltaYPixels / containerHeight) * 100;

        let newHotspot = { ...initialHotspot };

        if (type === 'move') {
          newHotspot.x = Math.max(0, Math.min(100 - newHotspot.width, initialHotspot.x + deltaXPercent));
          newHotspot.y = Math.max(0, Math.min(100 - newHotspot.height, initialHotspot.y + deltaYPercent));
        } else if (type === 'resize' && handle) {
          const MIN_SIZE = 3; // Minimum 3% size
          
          if (handle.includes('e')) {
            newHotspot.width = Math.max(MIN_SIZE, Math.min(100 - initialHotspot.x, initialHotspot.width + deltaXPercent));
          }
          if (handle.includes('w')) {
            // Logic: right edge stays fixed. Right Edge = x + width.
            const currentRight = initialHotspot.x + initialHotspot.width;
            const newX = Math.max(0, Math.min(currentRight - MIN_SIZE, initialHotspot.x + deltaXPercent));
            newHotspot.x = newX;
            newHotspot.width = currentRight - newX;
          }
          if (handle.includes('s')) {
            newHotspot.height = Math.max(MIN_SIZE, Math.min(100 - initialHotspot.y, initialHotspot.height + deltaYPercent));
          }
          if (handle.includes('n')) {
            const currentBottom = initialHotspot.y + initialHotspot.height;
            const newY = Math.max(0, Math.min(currentBottom - MIN_SIZE, initialHotspot.y + deltaYPercent));
            newHotspot.y = newY;
            newHotspot.height = currentBottom - newY;
          }
        }

        setHotspots(prev => prev.map(h => h.id === id ? newHotspot : h));
        requestRef.current = undefined;
      });
    };

    const handleMouseUp = () => {
      if (dragRef.current) {
         dragRef.current = null;
         // Slight delay to allow onClick to fire and check the isDraggingRef flag
         setTimeout(() => {
            isDraggingRef.current = false;
         }, 50);
      }
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
        requestRef.current = undefined;
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    
    // Also handle mouse leaving window
    window.addEventListener('mouseleave', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('mouseleave', handleMouseUp);
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [setHotspots]);

  const handleContainerClick = (e: MouseEvent<HTMLDivElement>) => {
    // If we were just dragging, ignore this click event
    if (isDraggingRef.current) return;
    
    if (!imgRef.current) return;
    
    // Check if we clicked an existing hotspot (or its resize handles)
    if ((e.target as HTMLElement).closest('.hotspot-marker')) return;

    const rect = imgRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    // Default size relative to aspect ratio to make a square
    const wPercent = 10;
    const hPercent = wPercent * (rect.width / rect.height);
    
    // Center the new hotspot on the click
    const centeredX = Math.max(0, Math.min(100 - wPercent, x - (wPercent / 2)));
    const centeredY = Math.max(0, Math.min(100 - hPercent, y - (hPercent / 2)));

    const newHotspot: Hotspot = {
      id: crypto.randomUUID(),
      x: centeredX,
      y: centeredY,
      width: wPercent,
      height: hPercent, 
      label: 'New Area',
      url: '#',
      shape: 'circle',
      color: 'blue',
      icon: 'none'
    };

    setHotspots(prev => [...prev, newHotspot]);
    setSelectedId(newHotspot.id);
  };

  const startDrag = (e: MouseEvent, id: string, type: 'move' | 'resize', handle?: string) => {
    e.stopPropagation();
    e.preventDefault(); // Prevent text selection
    if (!imgRef.current) return;

    const hotspot = hotspots.find(h => h.id === id);
    if (!hotspot) return;

    setSelectedId(id);
    isDraggingRef.current = false; // Reset initially
    
    const rect = imgRef.current.getBoundingClientRect();
    
    dragRef.current = {
      active: true,
      type,
      id,
      handle,
      startX: e.clientX,
      startY: e.clientY,
      initialHotspot: hotspot,
      containerWidth: rect.width,
      containerHeight: rect.height
    };
  };

  const updateHotspot = (id: string, updates: Partial<Hotspot>) => {
    setHotspots(prev => prev.map(h => h.id === id ? { ...h, ...updates } : h));
  };

  const removeHotspot = (id: string) => {
    setHotspots(prev => prev.filter(h => h.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  const duplicateHotspot = () => {
    if (!selectedHotspot) return;
    const newSpot: Hotspot = {
        ...selectedHotspot,
        id: crypto.randomUUID(),
        x: Math.min(90, selectedHotspot.x + 2), // Offset slightly
        y: Math.min(90, selectedHotspot.y + 2),
        label: `${selectedHotspot.label} (Copy)`
    };
    setHotspots([...hotspots, newSpot]);
    setSelectedId(newSpot.id);
  };

  const selectedHotspot = hotspots.find(h => h.id === selectedId);

  // Helper for resize handle
  const ResizeHandle = ({ position, cursor }: { position: string, cursor: string }) => (
    <div
      onMouseDown={(e) => startDrag(e, selectedId!, 'resize', position)}
      className={`absolute w-3.5 h-3.5 bg-white border border-indigo-600 rounded-full z-30 ${cursor} hover:scale-125 transition-transform shadow-sm`}
      style={{
        top: position.includes('n') ? '-7px' : 'auto',
        bottom: position.includes('s') ? '-7px' : 'auto',
        left: position.includes('w') ? '-7px' : 'auto',
        right: position.includes('e') ? '-7px' : 'auto',
      }}
    />
  );

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-full">
      {/* Editor Canvas */}
      <div className="flex-1 bg-slate-900/60 backdrop-blur-xl rounded-2xl p-6 overflow-hidden shadow-2xl border border-white/10 flex flex-col">
        <div className="mb-4 text-sm text-slate-400 flex justify-between items-center font-medium">
          <div className="flex items-center gap-2">
            <MousePointerClick className="w-4 h-4 text-indigo-400" />
            <span>Click to add. Drag to move/resize.</span>
          </div>
          <span className="bg-white/10 border border-white/5 px-3 py-1 rounded-full text-xs text-indigo-200">{hotspots.length} areas defined</span>
        </div>
        
        <div className="relative flex-1 flex items-center justify-center bg-slate-950/50 rounded-xl overflow-hidden select-none border border-white/5 shadow-inner">
          <div 
            className="relative inline-block max-w-full shadow-2xl select-none" 
            ref={containerRef}
            onClick={handleContainerClick}
          >
            <img 
              ref={imgRef}
              src={`data:${image.mimeType};base64,${image.base64}`} 
              alt="Generated Map" 
              className="max-h-[60vh] lg:max-h-[70vh] object-contain block pointer-events-none select-none"
              draggable={false}
            />
            
            {hotspots.map(spot => {
              const colorObj = AVAILABLE_COLORS.find(c => c.id === spot.color) || AVAILABLE_COLORS[0];
              const isActive = selectedId === spot.id;
              
              return (
                <div
                  key={spot.id}
                  onMouseDown={(e) => startDrag(e, spot.id, 'move')}
                  className={`hotspot-marker absolute cursor-move group transition-none flex items-center justify-center
                    ${isActive ? 'z-20' : 'z-10'}
                  `}
                  style={{
                    left: `${spot.x}%`,
                    top: `${spot.y}%`,
                    width: `${spot.width}%`,
                    height: `${spot.height}%`,
                    borderRadius: spot.shape === 'circle' ? '50%' : '6px',
                    backgroundColor: isActive ? `${colorObj.hex}40` : 'rgba(255,255,255,0.1)',
                    border: isActive ? `2px solid ${colorObj.hex}` : '2px solid rgba(255,255,255,0.4)',
                    boxShadow: isActive ? `0 0 15px ${colorObj.hex}40` : 'none'
                  }}
                >
                  {/* Icon Render */}
                  {spot.icon && spot.icon !== 'none' && (
                     <div 
                        className="pointer-events-none"
                        style={{ color: isActive ? colorObj.hex : 'rgba(255,255,255,0.8)' }}
                     >
                        <IconComponent name={spot.icon} className="w-5 h-5 drop-shadow-md" />
                     </div>
                  )}

                  {/* Tooltip - Always centered above */}
                  <div 
                    className={`absolute bottom-full left-1/2 -translate-x-1/2 mb-3 px-3 py-1.5 rounded-lg shadow-xl text-xs font-medium whitespace-nowrap pointer-events-none backdrop-blur-md border border-white/10
                        ${isActive ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0'}
                        transition-all duration-200 z-50
                    `}
                    style={{ backgroundColor: '#0f172aee', color: 'white' }}
                  >
                    {spot.label}
                    {/* Arrow */}
                    <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-[#0f172aee]"></div>
                  </div>

                  {/* Resize Handles (Only for selected) */}
                  {isActive && (
                    <>
                      <ResizeHandle position="nw" cursor="cursor-nw-resize" />
                      <ResizeHandle position="ne" cursor="cursor-ne-resize" />
                      <ResizeHandle position="sw" cursor="cursor-sw-resize" />
                      <ResizeHandle position="se" cursor="cursor-se-resize" />
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Properties Panel */}
      <div className="w-full lg:w-80 bg-slate-900/60 backdrop-blur-xl p-6 rounded-2xl border border-white/10 shadow-2xl flex flex-col gap-6 overflow-y-auto">
        <div>
          <h2 className="text-xl font-bold text-white mb-2 tracking-tight">Properties</h2>
          <p className="text-sm text-slate-400 font-light">Customize the selected hotspot.</p>
        </div>

        {selectedHotspot ? (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            {/* Label Input */}
            <div>
              <label className="block text-xs font-semibold text-indigo-300 mb-2 uppercase tracking-wider">Label</label>
              <div className="relative group">
                <Type className="absolute left-3 top-2.5 w-4 h-4 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
                <input 
                  type="text" 
                  value={selectedHotspot.label}
                  onChange={(e) => updateHotspot(selectedHotspot.id, { label: e.target.value })}
                  className="w-full bg-slate-950/50 border border-white/10 rounded-xl py-2 pl-9 pr-3 text-sm text-white focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 outline-none transition-all placeholder:text-slate-600"
                  placeholder="e.g. Area Name"
                />
              </div>
            </div>

            {/* URL Input */}
            <div>
              <label className="block text-xs font-semibold text-indigo-300 mb-2 uppercase tracking-wider">URL</label>
              <div className="relative group">
                <Globe className="absolute left-3 top-2.5 w-4 h-4 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
                <input 
                  type="text" 
                  value={selectedHotspot.url}
                  onChange={(e) => updateHotspot(selectedHotspot.id, { url: e.target.value })}
                  className="w-full bg-slate-950/50 border border-white/10 rounded-xl py-2 pl-9 pr-3 text-sm text-white focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 outline-none transition-all placeholder:text-slate-600"
                  placeholder="https://"
                />
              </div>
            </div>

            {/* Style Controls Row */}
            <div className="grid grid-cols-2 gap-4">
                {/* Shape Selector */}
                <div>
                    <label className="block text-xs font-semibold text-indigo-300 mb-2 uppercase tracking-wider">Shape</label>
                    <div className="flex gap-1 p-1 bg-slate-950/50 rounded-xl border border-white/10">
                        <button
                            onClick={() => updateHotspot(selectedHotspot.id, { shape: 'circle' })}
                            className={`flex-1 py-2 text-xs font-medium rounded-lg transition-all ${selectedHotspot.shape === 'circle' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
                            title="Circle"
                        >
                            O
                        </button>
                        <button
                            onClick={() => updateHotspot(selectedHotspot.id, { shape: 'rect' })}
                            className={`flex-1 py-2 text-xs font-medium rounded-lg transition-all ${selectedHotspot.shape === 'rect' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
                            title="Rectangle"
                        >
                            ⬜
                        </button>
                    </div>
                </div>

                {/* Icon Selector */}
                <div>
                     <label className="block text-xs font-semibold text-indigo-300 mb-2 uppercase tracking-wider">Icon</label>
                     <div className="relative">
                        <select 
                            value={selectedHotspot.icon || 'none'}
                            onChange={(e) => updateHotspot(selectedHotspot.id, { icon: e.target.value })}
                            className="w-full bg-slate-950/50 border border-white/10 rounded-xl py-2 px-3 text-sm text-white focus:ring-2 focus:ring-indigo-500/50 outline-none appearance-none"
                        >
                            {AVAILABLE_ICONS.map(icon => (
                                <option key={icon.id} value={icon.id}>{icon.label}</option>
                            ))}
                        </select>
                        <div className="absolute right-3 top-2.5 pointer-events-none text-slate-500">▼</div>
                     </div>
                </div>
            </div>

            {/* Color Palette */}
            <div>
                 <label className="block text-xs font-semibold text-indigo-300 mb-2 uppercase tracking-wider flex items-center gap-2">
                    <Palette className="w-3 h-3" /> Color Theme
                 </label>
                 <div className="flex flex-wrap gap-3">
                    {AVAILABLE_COLORS.map(color => (
                        <button
                            key={color.id}
                            onClick={() => updateHotspot(selectedHotspot.id, { color: color.id })}
                            className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 ${selectedHotspot.color === color.id ? 'border-white scale-110 shadow-lg' : 'border-transparent opacity-70 hover:opacity-100'}`}
                            style={{ backgroundColor: color.hex }}
                            title={color.id}
                        />
                    ))}
                 </div>
            </div>
            
            {/* Keyboard Help */}
            <div className="p-4 bg-indigo-900/20 border border-indigo-500/20 rounded-xl">
                <h4 className="text-xs font-semibold text-indigo-300 mb-2 flex items-center gap-2"><Keyboard className="w-3 h-3"/> Controls</h4>
                <div className="space-y-1 text-xs text-slate-400 font-medium">
                    <p className="flex justify-between"><span>Nudge</span> <span className="text-white bg-white/10 px-1.5 rounded">Arrow Keys</span></p>
                    <p className="flex justify-between"><span>Fast Nudge</span> <span className="text-white bg-white/10 px-1.5 rounded">Shift + Arrows</span></p>
                </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2 pt-2">
                 <button 
                    onClick={duplicateHotspot}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-medium text-white bg-slate-700/50 hover:bg-slate-700 border border-white/10 rounded-xl transition-colors"
                >
                    <Copy className="w-3.5 h-3.5" /> Duplicate
                </button>
                <button 
                onClick={() => removeHotspot(selectedHotspot.id)}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-medium text-red-300 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 rounded-xl transition-colors"
                >
                <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-500 p-8 border-2 border-dashed border-white/5 rounded-xl bg-white/5">
            <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mb-3">
                 <Plus className="w-6 h-6 opacity-50" />
            </div>
            <p className="text-center text-sm font-medium">Select a hotspot to edit</p>
            <p className="text-center text-xs opacity-60 mt-1">or click map to create new</p>
          </div>
        )}

        <div className="mt-auto pt-6 border-t border-white/10 flex gap-3">
          <button 
            onClick={onBack}
            className="px-4 py-2.5 text-slate-300 hover:text-white font-medium hover:bg-white/5 rounded-xl transition-colors"
          >
            Back
          </button>
          <button 
            onClick={onNext}
            disabled={hotspots.length === 0}
            className="flex-1 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-medium py-2.5 px-4 rounded-xl shadow-lg shadow-indigo-600/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
          >
            Generate HTML
          </button>
        </div>
      </div>
    </div>
  );
};