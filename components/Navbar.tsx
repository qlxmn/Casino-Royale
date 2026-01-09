import React from 'react';
import { useGame } from '../context/GameContext';
import { GameMode } from '../types';
import { ArrowLeft, Wallet, Clock, History, RotateCcw } from 'lucide-react';

interface NavbarProps {
  mode: GameMode;
  setMode: (mode: GameMode) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ mode, setMode }) => {
  const { balance, sessionPlaytime, totalPlaytime, resetBalance } = useGame();

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleReset = () => {
      // Direct reset without confirmation to avoid browser blocking issues
      resetBalance();
  };

  return (
    <nav className="w-full bg-black/80 backdrop-blur-md border-b border-purple-900/30 p-4 flex flex-col sm:flex-row justify-between items-center z-50 sticky top-0 gap-4 sm:gap-0">
      <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-start">
        <div className="flex items-center gap-4">
            {mode !== 'menu' && (
            <button 
                onClick={() => setMode('menu')}
                className="flex items-center gap-2 text-purple-300 hover:text-white transition-colors"
            >
                <ArrowLeft size={20} />
                <span className="hidden sm:inline">Menu</span>
            </button>
            )}
            <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold text-purple-500 serif tracking-wider">
                CASINO <span className="text-white">ROYALE</span>
                </h1>
            </div>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Playtime Stats */}
        <div className="hidden md:flex flex-col items-end mr-4 text-[10px] uppercase tracking-wider font-mono text-zinc-500">
            <div className="flex items-center gap-1" title="Tempo Sessione">
                <Clock size={10} /> 
                <span>Session: <span className="text-zinc-300">{formatTime(sessionPlaytime)}</span></span>
            </div>
            <div className="flex items-center gap-1" title="Tempo Totale">
                <History size={10} />
                <span>Total: <span className="text-zinc-300">{formatTime(totalPlaytime)}</span></span>
            </div>
        </div>

        {/* Balance & Reset */}
        <div className="flex items-center gap-4 bg-purple-900/20 px-4 py-2 rounded-full border border-purple-500/30 shadow-[0_0_15px_rgba(147,51,234,0.1)]">
            <div className="flex items-center gap-2">
                <Wallet className="text-purple-400" size={20} />
                <span className="text-purple-100 font-mono font-bold text-lg">€{balance.toLocaleString()}</span>
            </div>
            
            <div className="w-px h-6 bg-purple-500/30"></div>
            
            <button 
                onClick={handleReset}
                className="text-red-500 hover:text-red-400 transition-colors flex items-center gap-1 group relative p-1"
                title="Ricomincia da €500 (Reset)"
            >
                <RotateCcw size={20} className="group-hover:-rotate-180 transition-transform duration-500" />
            </button>
        </div>
      </div>
    </nav>
  );
};