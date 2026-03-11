
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Sparkles, Download, RefreshCw, Layers, Smartphone, Share2, 
  History, Trash2, Camera, Sun, Settings2, ChevronDown, ChevronUp,
  Video, Share, DownloadCloud, Image as ImageIcon, X
} from 'lucide-react';
import { STYLE_PRESETS } from './constants';
import { GeneratedImage, AspectRatio, ImageSize, LightingConfig, CameraConfig } from './types';
import { StyleCard } from './components/StyleCard';
import { generateRealisticImage } from './services/geminiService';
import { RealTimePreview } from './components/RealTimePreview';

const App: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [selectedStyle, setSelectedStyle] = useState(STYLE_PRESETS[0]);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>("9:16");
  const [imageSize, setImageSize] = useState<ImageSize>("1K");
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentImage, setCurrentImage] = useState<GeneratedImage | null>(null);
  const [history, setHistory] = useState<GeneratedImage[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [authRequired, setAuthRequired] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Advanced Configs
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [lighting, setLighting] = useState<LightingConfig>({
    direction: 'estúdio',
    color: 'natural',
    intensity: 80
  });
  const [camera, setCamera] = useState<CameraConfig>({
    angle: 'nível do olho',
    zoom: 'médio',
    fov: 'padrão'
  });

  useEffect(() => {
    const saved = localStorage.getItem('fotos_limpas_history');
    if (saved) {
      setHistory(JSON.parse(saved));
    }

    const checkAuth = async () => {
      if (typeof window.aistudio !== 'undefined') {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        setAuthRequired(!hasKey);
      }
    };
    checkAuth();
  }, []);

  const saveToHistory = useCallback((img: GeneratedImage) => {
    setHistory(prev => {
      const newHistory = [img, ...prev].slice(0, 20);
      localStorage.setItem('fotos_limpas_history', JSON.stringify(newHistory));
      return newHistory;
    });
  }, []);

  const handleSelectKey = async () => {
    if (typeof window.aistudio !== 'undefined') {
      await window.aistudio.openSelectKey();
      setAuthRequired(false);
    }
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim() && !selectedImage) return;

    setIsGenerating(true);
    try {
      const lightingPrompt = `lighting: ${lighting.direction} direction, ${lighting.color} color palette, ${lighting.intensity}% intensity`;
      const cameraPrompt = `camera: ${camera.angle} angle, ${camera.zoom} zoom level, ${camera.fov} field of view`;
      
      let basePrompt = prompt;
      if (selectedImage && !prompt) {
        basePrompt = "Transforme esta foto em um render 3D ultra realista mantendo o assunto principal.";
      }

      const fullPrompt = `${basePrompt}. Style settings: ${selectedStyle.promptSuffix}. ${lightingPrompt}. ${cameraPrompt}. High quality professional 3D render.`;
      
      const resultUrl = await generateRealisticImage(fullPrompt, aspectRatio, imageSize, selectedImage || undefined);
      
      const newImg: GeneratedImage = {
        id: Date.now().toString(),
        url: resultUrl,
        prompt: basePrompt,
        timestamp: Date.now()
      };

      setCurrentImage(newImg);
      saveToHistory(newImg);
    } catch (error: any) {
      if (error.message === "RE_AUTH_REQUIRED") {
        setAuthRequired(true);
      } else {
        alert("Erro ao gerar imagem. Verifique sua conexão ou API Key.");
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadImage = (url: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = `fotos-limpas-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const shareImage = async (url: string) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const file = new File([blob], 'foto-limpa-3d.png', { type: 'image/png' });
      if (navigator.share) {
        await navigator.share({
          files: [file],
          title: 'Meu Render 3D',
          text: 'Gerado com Fotos limpas Pro!'
        });
      }
    } catch (err) {
      console.error('Erro ao compartilhar:', err);
    }
  };

  const downloadApp = () => {
    const htmlContent = document.documentElement.outerHTML;
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'FotosLimpas_App.html';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    alert("Aplicativo baixado como arquivo HTML! Você pode abri-lo offline no seu navegador Android.");
  };

  const shareAppLink = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Fotos limpas - Criador 3D',
          text: 'Confira este app incrível para criar imagens 3D realistas!',
          url: window.location.href
        });
      } catch (err) {
        console.error('Erro ao compartilhar link do app:', err);
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert("Link do aplicativo copiado para a área de transferência!");
    }
  };

  if (authRequired) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center space-y-6">
        <Smartphone className="w-16 h-16 text-blue-500 mb-2" />
        <h1 className="text-3xl font-extrabold gradient-text">Fotos limpas Pro</h1>
        <p className="max-w-md text-slate-400">Ative sua licença selecionando uma API Key com faturamento ativo para começar a criar.</p>
        <button onClick={handleSelectKey} className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 px-10 rounded-2xl shadow-xl">Selecionar API Key</button>
        <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" className="text-xs text-slate-500 underline">Documentação de Faturamento</a>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-40">
      <header className="p-6 flex justify-between items-center sticky top-0 z-50 glass">
        <div className="flex items-center gap-2">
          <Sparkles className="text-blue-400 w-6 h-6" />
          <h1 className="text-xl font-bold">Fotos limpas</h1>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={downloadApp} 
            className="p-2 bg-blue-600/20 rounded-full hover:bg-blue-600/30 transition-colors group relative"
            title="Baixar Aplicativo"
          >
            <DownloadCloud className="w-5 h-5 text-blue-400" />
            <span className="absolute -bottom-10 left-1/2 -translate-x-1/2 bg-slate-800 text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 whitespace-nowrap">Baixar App</span>
          </button>
          <button onClick={() => setShowHistory(true)} className="p-2 bg-slate-800 rounded-full"><History className="w-5 h-5 text-slate-300" /></button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 mt-6 space-y-8">
        {/* Quick App Access */}
        <div className="bg-gradient-to-br from-blue-900/40 to-purple-900/40 border border-blue-500/20 rounded-3xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Smartphone className="w-8 h-8 text-blue-400" />
            <div>
              <p className="text-sm font-bold">Fotos limpas Mobile</p>
              <p className="text-[10px] text-slate-400">Instale ou compartilhe o acesso rápido</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={shareAppLink}
              className="px-3 py-1.5 bg-slate-800 rounded-lg text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 hover:bg-slate-700"
            >
              <Share className="w-3 h-3" /> Compartilhar
            </button>
          </div>
        </div>

        {/* Styles Section */}
        <section className="space-y-4">
          <h2 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Estilos Base</h2>
          <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
            {STYLE_PRESETS.map(style => (
              <StyleCard key={style.id} style={style} isActive={selectedStyle.id === style.id} onClick={() => setSelectedStyle(style)} />
            ))}
          </div>
        </section>

        {/* Advanced Config Toggle */}
        <section className="glass rounded-3xl overflow-hidden border border-slate-700/50">
          <button 
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="w-full flex items-center justify-between p-5 hover:bg-slate-800/30 transition-colors"
          >
            <div className="flex items-center gap-3">
              <Settings2 className="w-5 h-5 text-blue-400" />
              <span className="font-semibold text-sm">Personalização Avançada</span>
            </div>
            {showAdvanced ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {showAdvanced && (
            <div className="p-6 pt-0 space-y-8 animate-in slide-in-from-top-4 duration-300">
              
              {/* Real-time Visual Feedback */}
              <RealTimePreview lighting={lighting} camera={camera} />

              {/* Lighting */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-700 pb-2">
                  <Sun className="w-4 h-4 text-amber-400" />
                  <h3 className="text-xs font-bold uppercase text-slate-400">Iluminação</h3>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Direção</label>
                    <select 
                      value={lighting.direction}
                      onChange={(e) => setLighting({...lighting, direction: e.target.value as any})}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2 text-xs focus:ring-1 focus:ring-blue-500 outline-none"
                    >
                      <option value="estúdio">Estúdio (Suave)</option>
                      <option value="frontal">Frontal (Direta)</option>
                      <option value="lateral">Lateral (Dramática)</option>
                      <option value="superior">Superior (Zenital)</option>
                      <option value="contra-luz">Contra-Luz (Rim)</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Esquema de Cor</label>
                    <select 
                      value={lighting.color}
                      onChange={(e) => setLighting({...lighting, color: e.target.value as any})}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2 text-xs focus:ring-1 focus:ring-blue-500 outline-none"
                    >
                      <option value="natural">Natural</option>
                      <option value="fria (azul)">Fria (Blue Hour)</option>
                      <option value="quente (dourada)">Quente (Golden Hour)</option>
                      <option value="neon">Neon Futurista</option>
                      <option value="sunset">Pôr do Sol</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Intensidade: {lighting.intensity}%</label>
                  </div>
                  <input 
                    type="range" min="0" max="100" step="5"
                    value={lighting.intensity}
                    onChange={(e) => setLighting({...lighting, intensity: parseInt(e.target.value)})}
                    className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                  />
                </div>
              </div>

              {/* Camera */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-700 pb-2">
                  <Video className="w-4 h-4 text-blue-400" />
                  <h3 className="text-xs font-bold uppercase text-slate-400">Câmera</h3>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Ângulo</label>
                    <select 
                      value={camera.angle}
                      onChange={(e) => setCamera({...camera, angle: e.target.value as any})}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2 text-xs focus:ring-1 focus:ring-blue-500 outline-none"
                    >
                      <option value="nível do olho">Nível do Olho</option>
                      <option value="ângulo baixo">Ângulo Baixo (Imponente)</option>
                      <option value="ângulo alto">Ângulo Alto</option>
                      <option value="vista aérea">Vista Aérea (Drone)</option>
                      <option value="macro">Macro (Detalhes)</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">F.O.V (Campo de Visão)</label>
                    <select 
                      value={camera.fov}
                      onChange={(e) => setCamera({...camera, fov: e.target.value as any})}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2 text-xs focus:ring-1 focus:ring-blue-500 outline-none"
                    >
                      <option value="padrão">Padrão</option>
                      <option value="grande angular">Grande Angular</option>
                      <option value="olho de peixe">Olho de Peixe</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Zoom</label>
                  <div className="flex gap-2">
                    {['close-up', 'médio', 'amplo'].map((z) => (
                      <button 
                        key={z}
                        onClick={() => setCamera({...camera, zoom: z as any})}
                        className={`flex-1 py-2 rounded-xl text-[10px] font-bold uppercase border transition-all ${camera.zoom === z ? 'bg-blue-600 border-blue-500 text-white' : 'bg-slate-900 border-slate-700 text-slate-400'}`}
                      >
                        {z}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Global Settings */}
        <section className="grid grid-cols-2 gap-4">
          <div className="glass rounded-2xl p-4 space-y-1">
            <label className="text-[10px] text-slate-500 font-bold uppercase">Proporção</label>
            <select value={aspectRatio} onChange={(e) => setAspectRatio(e.target.value as any)} className="w-full bg-transparent text-xs font-medium focus:outline-none">
              <option value="9:16">Android (9:16)</option>
              <option value="1:1">Quadrado (1:1)</option>
              <option value="16:9">Widescreen (16:9)</option>
            </select>
          </div>
          <div className="glass rounded-2xl p-4 space-y-1">
            <label className="text-[10px] text-slate-500 font-bold uppercase">Qualidade</label>
            <select value={imageSize} onChange={(e) => setImageSize(e.target.value as any)} className="w-full bg-transparent text-xs font-medium focus:outline-none">
              <option value="1K">1K (Rápido)</option>
              <option value="2K">2K (High-Res)</option>
              <option value="4K">4K (Ultra-Pro)</option>
            </select>
          </div>
        </section>

        {/* Prompt Input & Photo Import */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Sua Ideia</h2>
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600/10 text-blue-400 rounded-xl text-[10px] font-bold uppercase tracking-wider hover:bg-blue-600/20 transition-all border border-blue-500/30"
            >
              <ImageIcon className="w-3.5 h-3.5" /> Importar Foto
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleImageUpload} 
              accept="image/*" 
              className="hidden" 
            />
          </div>

          <div className="relative group">
            {selectedImage && (
              <div className="absolute top-4 right-4 z-20 animate-in fade-in zoom-in duration-300">
                <div className="relative group/thumb">
                  <img 
                    src={selectedImage} 
                    className="w-16 h-16 object-cover rounded-xl border-2 border-blue-500 shadow-xl" 
                  />
                  <button 
                    onClick={() => setSelectedImage(null)}
                    className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full shadow-lg opacity-0 group-hover/thumb:opacity-100 transition-opacity"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              </div>
            )}
            
            <textarea
              placeholder={selectedImage ? "Descreva mudanças ou deixe vazio para 3D real..." : "Descreva o que deseja ver... (ex: Dragão de cristal voando sobre o oceano)"}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full h-32 bg-slate-800/40 border border-slate-700 rounded-3xl p-6 text-base focus:ring-2 focus:ring-blue-500/50 transition-all resize-none"
            />
            {isGenerating && (
              <div className="absolute inset-0 bg-slate-900/90 rounded-3xl flex flex-col items-center justify-center space-y-3 z-10">
                <RefreshCw className="w-8 h-8 text-blue-500 animate-spin" />
                <p className="text-blue-400 text-sm font-bold animate-pulse">Calculando Iluminação & Câmera...</p>
              </div>
            )}
          </div>
        </section>

        {/* Preview */}
        {currentImage && !isGenerating && (
          <div className="relative rounded-3xl overflow-hidden shadow-2xl animate-in fade-in duration-700">
            <img src={currentImage.url} className="w-full object-contain max-h-[70vh] rounded-3xl" />
            <div className="absolute bottom-4 left-4 right-4 flex gap-2">
              <button onClick={() => downloadImage(currentImage.url)} className="flex-1 bg-white text-black font-bold py-3 rounded-xl flex items-center justify-center gap-2 shadow-lg"><Download className="w-4 h-4" /> Salvar</button>
              <button onClick={() => shareImage(currentImage.url)} className="p-3 bg-black/40 backdrop-blur-xl rounded-xl"><Share2 className="w-5 h-5 text-white" /></button>
            </div>
          </div>
        )}
      </main>

      {/* History Drawer */}
      {showHistory && (
        <div className="fixed inset-0 z-[100] bg-black/95 animate-in slide-in-from-bottom duration-300">
          <div className="p-6 h-full flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">Histórico Fotos limpas</h2>
              <div className="flex gap-4">
                <button onClick={() => { if(confirm('Apagar histórico?')) { setHistory([]); localStorage.removeItem('fotos_limpas_history'); }}} className="text-red-400"><Trash2 className="w-5 h-5" /></button>
                <button onClick={() => setShowHistory(false)} className="bg-slate-800 px-4 py-2 rounded-xl text-sm">Voltar</button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 overflow-y-auto pb-10">
              {history.map(img => (
                <div key={img.id} onClick={() => {setCurrentImage(img); setShowHistory(false)}} className="aspect-[9/16] rounded-xl overflow-hidden border border-slate-800 relative group cursor-pointer">
                  <img src={img.url} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"><Layers className="w-6 h-6" /></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* FAB - Action Button */}
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 w-full max-w-sm px-6">
        <button
          onClick={handleGenerate}
          disabled={isGenerating || (!prompt.trim() && !selectedImage)}
          className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 disabled:from-slate-800 disabled:to-slate-900 text-white font-extrabold py-5 rounded-2xl shadow-2xl flex items-center justify-center gap-3 active:scale-95 transition-transform"
        >
          {isGenerating ? <RefreshCw className="animate-spin w-5 h-5" /> : <><Sparkles className="w-5 h-5" /> {selectedImage ? 'REMODELAR EM 3D' : 'GERAR IMAGEM 3D'}</>}
        </button>
      </div>
    </div>
  );
};

export default App;
