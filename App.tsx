import React, { useState, useRef } from 'react';
import { Hotspot, AppStep, GeneratedImage } from './types';
import { HotspotEditor } from './components/HotspotEditor';
import { CodeExport } from './components/CodeExport';
import { Map, Upload, AlertCircle, MousePointer2, Code, LayoutTemplate, Image as ImageIcon, Loader2 } from 'lucide-react';

// Import images so Vite processes them for production builds
import map1Image from './assets/map1.jpeg';
import map2Image from './assets/map2.png';
import map3Image from './assets/map3.jpeg';
import map4Image from './assets/map4.jpeg';
import map5Image from './assets/map5.png';

const TEMPLATES = [
  { 
    id: 'map1', 
    label: 'Map 1', 
    url: map1Image
  },
  { 
    id: 'map2', 
    label: 'Map 2', 
    url: map2Image
  },
  { 
    id: 'map3', 
    label: 'Map 3', 
    url: map3Image
  },
  { 
    id: 'map4', 
    label: 'Map 4', 
    url: map4Image
  },
  { 
    id: 'map5', 
    label: 'Map 5', 
    url: map5Image
  }
];

export default function App() {
  const [step, setStep] = useState<AppStep>(AppStep.UPLOAD);
  const [error, setError] = useState<string | null>(null);
  const [isLoadingTemplate, setIsLoadingTemplate] = useState<string | null>(null);
  
  const [generatedImage, setGeneratedImage] = useState<GeneratedImage | null>(null);
  const [hotspots, setHotspots] = useState<Hotspot[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate type (JPEG or PNG)
    if (!file.type.match('image/jpeg') && !file.type.match('image/png')) {
        setError("Please upload a valid JPEG or PNG image.");
        return;
    }
    
    setError(null);

    const reader = new FileReader();
    reader.onload = (event) => {
        const result = event.target?.result as string;
        // result format: "data:image/jpeg;base64,/9j/4AAQSkZJRg..."
        const [meta, base64] = result.split(',');
        const mimeType = meta.match(/:(.*?);/)?.[1] || 'image/jpeg';

        setGeneratedImage({
            base64,
            mimeType
        });
        setStep(AppStep.EDITOR);
        setHotspots([]);
    };
    reader.onerror = () => {
        setError("Failed to read file.");
    };
    reader.readAsDataURL(file);
  };

  const loadTemplate = async (template: typeof TEMPLATES[0]) => {
    try {
        setIsLoadingTemplate(template.id);
        setError(null);
        
        const response = await fetch(template.url);
        const blob = await response.blob();
        
        const reader = new FileReader();
        reader.onloadend = () => {
            const result = reader.result as string;
            const [meta, base64] = result.split(',');
            const mimeType = meta.match(/:(.*?);/)?.[1] || 'image/jpeg';

            setGeneratedImage({ base64, mimeType });
            setStep(AppStep.EDITOR);
            setHotspots([]);
            setIsLoadingTemplate(null);
        };
        reader.readAsDataURL(blob);

    } catch (err) {
        setError("Failed to load template image.");
        setIsLoadingTemplate(null);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="min-h-screen flex flex-col font-sans selection:bg-indigo-500/30">
      {/* Header */}
      <header className="border-b border-white/10 bg-slate-950/30 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-18 flex items-center justify-between py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Map className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-xl tracking-tight text-white leading-none">MapMaker</h1>
              <span className="text-xs text-blue-400 font-medium tracking-wider uppercase">Studio</span>
            </div>
          </div>
          
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wide hidden sm:flex">
             <div className={`px-3 py-1.5 rounded-full border transition-all ${step === AppStep.UPLOAD ? "bg-white/10 border-white/20 text-white" : "border-transparent text-slate-500"}`}>1. Upload</div>
             <div className="w-4 h-[1px] bg-slate-700"></div>
             <div className={`px-3 py-1.5 rounded-full border transition-all ${step === AppStep.EDITOR ? "bg-white/10 border-white/20 text-white" : "border-transparent text-slate-500"}`}>2. Edit</div>
             <div className="w-4 h-[1px] bg-slate-700"></div>
             <div className={`px-3 py-1.5 rounded-full border transition-all ${step === AppStep.EXPORT ? "bg-white/10 border-white/20 text-white" : "border-transparent text-slate-500"}`}>3. Export</div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-6 flex flex-col">
        {step === AppStep.UPLOAD && (
          <div className="max-w-5xl mx-auto w-full mt-8 animate-in fade-in slide-in-from-bottom-8 duration-700 pb-20">
            
            <div className="text-center mb-12">
              <h2 className="text-5xl md:text-6xl font-extrabold mb-6 tracking-tight">
                <span className="bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">Interactive Maps,</span><br/>
                <span className="bg-gradient-to-r from-indigo-400 to-blue-400 bg-clip-text text-transparent">Reimagined.</span>
              </h2>
              <p className="text-slate-400 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed font-light">
                Transform static visuals into engaging, navigable experiences. <br/>Upload, define hotspots, and embed anywhere.
              </p>
            </div>

            {/* Glass Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
              {[
                { icon: LayoutTemplate, title: "Upload Image", desc: "Support for high-res JPG & PNG files." },
                { icon: MousePointer2, title: "Visual Editor", desc: "Drag, resize, and position hotspots with precision." },
                { icon: Code, title: "Export Code", desc: "Production-ready HTML & CSS, no dependencies." }
              ].map((feature, idx) => (
                <div key={idx} className="bg-white/5 backdrop-blur-md border border-white/10 p-6 rounded-2xl flex flex-col items-center text-center hover:bg-white/10 transition-colors duration-300 shadow-xl">
                  <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center mb-4 border border-white/10">
                    <feature.icon className="w-6 h-6 text-indigo-400" />
                  </div>
                  <h3 className="font-bold text-white mb-2 text-lg">{feature.title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{feature.desc}</p>
                </div>
              ))}
            </div>

            {/* Upload Box */}
            <div 
                className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-3xl p-12 shadow-2xl flex flex-col items-center justify-center hover:border-indigo-500/50 hover:shadow-indigo-500/10 transition-all duration-300 group cursor-pointer max-w-3xl mx-auto relative overflow-hidden mb-16" 
                onClick={triggerFileInput}
            >
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-indigo-600/20 rounded-full blur-3xl group-hover:bg-indigo-600/30 transition-all duration-500"></div>
              
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/jpeg, image/png" 
                onChange={handleFileUpload}
              />
              
              <div className="relative w-24 h-24 bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-105 transition-transform duration-300 border border-white/5 shadow-xl">
                <Upload className="w-10 h-10 text-indigo-400 group-hover:text-indigo-300 transition-colors" />
              </div>

              <div className="relative text-center">
                <h3 className="text-2xl font-bold text-white mb-3">Drop your image here</h3>
                <p className="text-slate-400 mb-8 font-light">or click to browse from your computer</p>
                
                <button
                  className="bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-semibold py-3 px-8 rounded-xl transition-all shadow-lg shadow-indigo-600/20"
                >
                  Select File
                </button>
              </div>

              {error && (
                <div className="mt-8 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-300 text-sm flex items-center gap-2 backdrop-blur-sm animate-in fade-in slide-in-from-bottom-2">
                   <AlertCircle className="w-4 h-4" />
                  {error}
                </div>
              )}
            </div>

            {/* Template Section */}
            <div className="max-w-5xl mx-auto">
                <div className="flex items-center gap-3 mb-6">
                    <ImageIcon className="w-5 h-5 text-indigo-400" />
                    <h3 className="text-xl font-bold text-white">Or start with a template</h3>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    {TEMPLATES.map(template => (
                        <button 
                            key={template.id}
                            onClick={() => loadTemplate(template)}
                            disabled={isLoadingTemplate !== null}
                            className="group relative aspect-[4/3] rounded-xl overflow-hidden border border-white/10 hover:border-indigo-500/50 transition-all shadow-lg"
                        >
                            <img 
                                src={template.url} 
                                alt={template.label} 
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex items-end p-3">
                                <span className="text-xs font-bold text-white">{template.label}</span>
                            </div>
                            
                            {/* Loading Overlay */}
                            {isLoadingTemplate === template.id && (
                                <div className="absolute inset-0 bg-slate-900/80 flex items-center justify-center backdrop-blur-sm">
                                    <Loader2 className="w-6 h-6 text-indigo-400 animate-spin" />
                                </div>
                            )}
                        </button>
                    ))}
                </div>
            </div>
          </div>
        )}

        {step === AppStep.EDITOR && generatedImage && (
          <HotspotEditor 
            image={generatedImage}
            hotspots={hotspots}
            setHotspots={setHotspots}
            onNext={() => setStep(AppStep.EXPORT)}
            onBack={() => setStep(AppStep.UPLOAD)}
          />
        )}

        {step === AppStep.EXPORT && generatedImage && (
          <CodeExport 
            image={generatedImage}
            hotspots={hotspots}
            onReset={() => {
              setStep(AppStep.UPLOAD);
              setHotspots([]);
            }}
            onBack={() => setStep(AppStep.EDITOR)}
          />
        )}
      </main>
    </div>
  );
}