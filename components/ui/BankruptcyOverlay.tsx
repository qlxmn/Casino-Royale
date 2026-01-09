import React from 'react';
import { useGame } from '../../context/GameContext';
import { RefreshCw, TrendingDown } from 'lucide-react';

export const BankruptcyOverlay: React.FC = () => {
  const { recoverFromBankruptcy } = useGame();

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden">
      {/* Red Background with Pulse */}
      <div className="absolute inset-0 bg-red-950 animate-pulse"></div>
      <div className="absolute inset-0 bg-gradient-to-t from-black via-red-900/50 to-black opacity-90"></div>
      
      {/* Noise Texture Overlay */}
      <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')]"></div>

      <div className="relative z-10 flex flex-col items-center text-center p-8 max-w-2xl w-full animate-pop-in">
        <TrendingDown size={80} className="text-red-500 mb-6 drop-shadow-[0_0_15px_rgba(220,38,38,0.8)]" />
        
        <h1 className="text-6xl md:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-b from-red-500 to-red-900 mb-2 drop-shadow-sm font-serif tracking-tighter">
          BANCAROTTA
        </h1>
        
        <p className="text-xl md:text-2xl text-red-200 font-light tracking-widest uppercase mb-12 border-t border-b border-red-800/50 py-4 w-full">
          Hai perso tutto il tuo patrimonio
        </p>

        <div className="bg-black/40 backdrop-blur-md border border-red-500/30 p-8 rounded-2xl shadow-2xl w-full max-w-md">
            <p className="text-zinc-400 mb-6">
                La fortuna non è stata dalla tua parte questa volta. 
                Tuttavia, il Casinò Royale offre sempre una seconda possibilità.
            </p>
            
            <button 
                onClick={recoverFromBankruptcy}
                className="w-full group relative px-8 py-4 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl transition-all shadow-[0_0_30px_rgba(220,38,38,0.4)] hover:shadow-[0_0_50px_rgba(220,38,38,0.6)] uppercase tracking-widest flex items-center justify-center gap-3 overflow-hidden"
            >
                <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-shimmer"></div>
                <RefreshCw className="group-hover:rotate-180 transition-transform duration-500" />
                Accetta Prestito (€500)
            </button>
        </div>
      </div>
    </div>
  );
};