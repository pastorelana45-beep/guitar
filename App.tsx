
import React, { useState, useEffect } from 'react';
import GuitarString from './components/GuitarString';
import Controls from './components/Controls';
import { audioEngine } from './services/audioEngine';
import { ToneSettings, AITip } from './types';
import { getToneAdvice } from './services/geminiService';

const STRINGS = [
  { note: 'E', freq: 82.41, color: '#f59e0b' },
  { note: 'A', freq: 110.00, color: '#f59e0b' },
  { note: 'D', freq: 146.83, color: '#d4d4d8' },
  { note: 'G', freq: 196.00, color: '#d4d4d8' },
  { note: 'B', freq: 246.94, color: '#a1a1aa' },
  { note: 'E', freq: 329.63, color: '#a1a1aa' },
];

const App: React.FC = () => {
  const [hasStarted, setHasStarted] = useState(false);
  const [settings, setSettings] = useState<ToneSettings>({
    gain: 0.6,
    distortion: 0.4,
    tone: 0.5,
    reverb: 0.2
  });
  const [aiTip, setAiTip] = useState<AITip | null>(null);
  const [isLoadingTip, setIsLoadingTip] = useState(false);

  const startApp = async () => {
    await audioEngine.init();
    setHasStarted(true);
  };

  useEffect(() => {
    if (hasStarted) {
      audioEngine.updateSettings(settings);
    }
  }, [settings, hasStarted]);

  const fetchAdvice = async () => {
    setIsLoadingTip(true);
    const advice = await getToneAdvice(settings);
    setAiTip(advice);
    setIsLoadingTip(false);
  };

  if (!hasStarted) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black">
        <div className="text-center p-8 max-w-md">
          <div className="mb-8 flex justify-center">
            <div className="w-20 h-20 bg-amber-500 rounded-full flex items-center justify-center animate-pulse">
              <i className="fa-solid fa-guitar text-4xl text-black"></i>
            </div>
          </div>
          <h1 className="text-4xl font-black mb-4 tracking-tighter text-white">ELECTRIC PRO</h1>
          <p className="text-zinc-400 mb-8 font-light">Experience high-fidelity electric guitar synthesis. Pluck the strings to play.</p>
          <button 
            onClick={startApp}
            className="w-full py-4 bg-white text-black font-bold rounded-xl hover:bg-amber-500 hover:text-white transition-all transform active:scale-95 shadow-xl shadow-amber-500/20"
          >
            PLUG IN & START
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col items-center p-4 md:p-8 guitar-texture">
      {/* Header */}
      <div className="w-full max-w-4xl flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-black tracking-tighter text-amber-500">STRAT-X</h1>
          <p className="text-[10px] text-zinc-500 uppercase tracking-widest">Digital Modeling Amp</p>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={fetchAdvice}
            disabled={isLoadingTip}
            className="px-4 py-2 bg-zinc-900 border border-white/10 rounded-lg text-xs font-bold hover:bg-zinc-800 transition-colors flex items-center gap-2 disabled:opacity-50"
          >
            <i className={`fa-solid fa-wand-magic-sparkles ${isLoadingTip ? 'animate-spin' : ''}`}></i>
            AI TONE ADVICE
          </button>
        </div>
      </div>

      {/* Main Guitar Interface */}
      <main className="w-full max-w-5xl flex flex-col md:flex-row gap-8 items-start">
        
        {/* String Area */}
        <div className="flex-1 w-full bg-zinc-900/40 rounded-[40px] border border-white/5 p-8 shadow-inner relative overflow-hidden">
          <div className="absolute top-0 bottom-0 left-20 w-[2px] bg-zinc-800" /> {/* Fret shadow */}
          <div className="absolute top-0 bottom-0 left-40 w-[2px] bg-zinc-800" /> {/* Fret shadow */}
          
          <div className="space-y-2">
            {STRINGS.map((s, idx) => (
              <GuitarString 
                key={idx} 
                frequency={s.freq} 
                label={s.note} 
                color={s.color}
              />
            ))}
          </div>
        </div>

        {/* Sidebar Controls */}
        <div className="w-full md:w-80 space-y-6">
          <Controls settings={settings} onChange={setSettings} />
          
          {/* AI Feedback Panel */}
          {aiTip && (
            <div className="p-5 bg-amber-500/10 border border-amber-500/20 rounded-2xl animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex items-center gap-2 mb-2">
                <i className="fa-solid fa-bolt text-amber-500"></i>
                <h3 className="text-xs font-black text-amber-500 uppercase">{aiTip.title}</h3>
              </div>
              <p className="text-sm text-zinc-300 leading-relaxed italic">
                "{aiTip.content}"
              </p>
            </div>
          )}

          <div className="p-6 bg-zinc-900/50 rounded-2xl border border-white/5">
            <h4 className="text-[10px] uppercase font-bold text-zinc-500 mb-4 tracking-widest">Master Output</h4>
            <div className="h-2 w-full bg-zinc-800 rounded-full overflow-hidden">
              <div className="h-full bg-amber-500 w-2/3 shadow-[0_0_10px_rgba(245,158,11,0.5)]"></div>
            </div>
            <div className="mt-4 flex justify-between text-[10px] text-zinc-600 font-mono">
              <span>-INF</span>
              <span>0dB</span>
              <span>+6dB</span>
            </div>
          </div>
        </div>
      </main>

      {/* Footer / Info */}
      <footer className="mt-auto pt-12 text-zinc-600 text-[10px] uppercase tracking-[0.2em] font-light">
        Electric String Pro • Low Latency Audio Engine • v1.0.4
      </footer>
    </div>
  );
};

export default App;
