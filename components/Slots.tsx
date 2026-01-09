import React, { useState, useEffect } from 'react';
import { useGame } from '../context/GameContext';
import { Gem, Cherry, Bell, Star, Zap, DollarSign, HelpCircle, Crown } from 'lucide-react';
import { TutorialModal } from './ui/TutorialModal';

const SYMBOLS = [
  { id: 'cherry', icon: Cherry, color: 'text-red-500', value: 2 },
  { id: 'bell', icon: Bell, color: 'text-yellow-400', value: 5 },
  { id: 'gem', icon: Gem, color: 'text-purple-400', value: 10 },
  { id: 'star', icon: Star, color: 'text-blue-400', value: 20 },
  { id: 'seven', icon: DollarSign, color: 'text-green-500', value: 50 },
  { id: 'zap', icon: Zap, color: 'text-white', value: 100 },
];

export const Slots: React.FC = () => {
  const { balance, updateBalance, checkBankruptcy } = useGame();
  
  const [reels, setReels] = useState([SYMBOLS[0], SYMBOLS[1], SYMBOLS[2]]);
  const [bet, setBet] = useState(10);
  const [spinning, setSpinning] = useState(false);
  const [message, setMessage] = useState('');
  const [winAmount, setWinAmount] = useState(0);
  const [showTutorial, setShowTutorial] = useState(false);

  // High Stakes
  const [isHighStakes, setIsHighStakes] = useState(false);
  const [customBetInput, setCustomBetInput] = useState('');

  // Animation states
  const [animIndices, setAnimIndices] = useState([0, 0, 0]);

  useEffect(() => {
    if (spinning) {
      const interval = setInterval(() => {
        setAnimIndices(prev => prev.map(() => Math.floor(Math.random() * SYMBOLS.length)));
      }, 100);
      return () => clearInterval(interval);
    }
  }, [spinning]);

  const toggleHighStakes = () => {
      if (!spinning) {
          setIsHighStakes(!isHighStakes);
          setBet(isHighStakes ? 10 : 100); // Reset default bet
      }
  };

  const handleCustomBet = () => {
    const val = parseInt(customBetInput);
    if (!isNaN(val) && val > 0) {
        setBet(val);
        setCustomBetInput('');
    }
  };

  const spin = () => {
    if (balance < bet) {
      setMessage("Fondi insufficienti!");
      return;
    }
    if (spinning) return;

    updateBalance(-bet);
    setSpinning(true);
    setMessage('');
    setWinAmount(0);

    setTimeout(() => {
      finalizeSpin();
    }, 2000);
  };

  const setAllIn = () => {
      if (balance > 0) {
          setBet(balance);
      }
  };

  const finalizeSpin = () => {
    setSpinning(false);
    
    const r1 = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
    const r2 = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
    const r3 = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];

    setReels([r1, r2, r3]);

    // Check Win
    let win = 0;
    let msg = '';

    if (r1.id === r2.id && r2.id === r3.id) {
      win = bet * r1.value;
      msg = `JACKPOT! ${r1.id.toUpperCase()} x3`;
    } else if (r1.id === r2.id || r2.id === r3.id || r1.id === r3.id) {
      const match = r1.id === r2.id ? r1 : r3;
      win = Math.floor(bet * (match.value / 2)); 
      if (win < bet) win = bet; 
      msg = `Coppia di ${match.id}!`;
    }

    if (win > 0) {
      updateBalance(win);
      setWinAmount(win);
      setMessage(msg);
    } else {
      setMessage("Nessuna vincita.");
      checkBankruptcy();
    }
  };

  const rules = [
    "Scegli la puntata e premi SPIN.",
    "Ottieni 3 simboli uguali per vincere il valore del simbolo moltiplicato per la puntata.",
    "2 simboli uguali danno una vincita minore.",
    "Zap (Fulmine) paga 100x.",
    "Dollaro paga 50x.",
    "Stella paga 20x.",
    "Gemma paga 10x."
  ];

  return (
    <div className={`flex flex-col items-center justify-center min-h-[calc(100vh-80px)] p-4 text-white relative transition-colors duration-1000 ${isHighStakes ? 'bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-yellow-900/20 via-black to-black' : 'bg-[#050505]'}`}>
      
      <button onClick={() => setShowTutorial(true)} className="absolute top-4 right-4 z-30 text-zinc-400 hover:text-white">
          <HelpCircle size={28} />
      </button>

      {/* High Stakes Toggle */}
      <button 
        onClick={toggleHighStakes} 
        className={`absolute top-4 left-4 z-30 flex items-center gap-2 px-4 py-2 rounded-full border transition-all ${isHighStakes ? 'bg-yellow-600/20 border-yellow-500 text-yellow-400' : 'bg-zinc-800 border-zinc-600 text-zinc-400'}`}
      >
        <Crown size={18} />
        <span className="text-xs font-bold uppercase tracking-wider">{isHighStakes ? 'Tavolo VIP' : 'Tavolo Standard'}</span>
      </button>

      <div className="text-center mb-8 mt-8">
        <h2 className={`text-3xl font-bold serif tracking-widest ${isHighStakes ? 'text-yellow-500' : 'text-purple-500'}`}>NEON SLOTS {isHighStakes && 'GOLD'}</h2>
      </div>

      {/* Machine Body */}
      <div className={`bg-zinc-900 p-8 rounded-3xl border-4 shadow-2xl relative max-w-2xl w-full ${isHighStakes ? 'border-yellow-600 shadow-yellow-600/20' : 'border-purple-900 shadow-[0_0_60px_rgba(147,51,234,0.3)]'}`}>
        
        {/* Reels Container */}
        <div className="flex gap-4 justify-center mb-12 bg-black/50 p-6 rounded-xl border border-white/10 shadow-inner">
           {reels.map((symbol, idx) => {
             const AnimSymbol = SYMBOLS[animIndices[idx]];
             const AnimIcon = AnimSymbol.icon;
             const SymbolIcon = symbol.icon;

             return (
             <div key={idx} className={`w-24 h-32 md:w-32 md:h-40 bg-gradient-to-b from-zinc-800 to-black border-2 rounded-lg flex items-center justify-center overflow-hidden relative ${isHighStakes ? 'border-yellow-700' : 'border-zinc-700'}`}>
               
               {spinning ? (
                 <div className="flex flex-col animate-pulse blur-sm">
                    {/* Blurred animation effect */}
                    <AnimIcon size={48} className={`opacity-50 ${AnimSymbol.color}`} />
                 </div>
               ) : (
                 <div className={`transform transition-all duration-500 hover:scale-110 ${winAmount > 0 ? 'animate-bounce' : ''}`}>
                    <SymbolIcon size={64} className={symbol.color} />
                 </div>
               )}
               
               {/* Reel Shine */}
               <div className="absolute inset-0 bg-gradient-to-b from-white/10 via-transparent to-black/40 pointer-events-none"></div>
             </div>
           );
           })}
        </div>

        {/* Display Info */}
        <div className={`flex justify-between items-center mb-8 px-4 bg-black/80 py-4 rounded-lg border ${isHighStakes ? 'border-yellow-500/30' : 'border-purple-500/30'}`}>
           <div className="text-zinc-400 font-mono text-sm">VINCITA</div>
           <div className={`text-2xl font-bold font-mono ${winAmount > 0 ? 'text-green-400' : 'text-zinc-600'}`}>€{winAmount}</div>
        </div>

        {message && (
            <div className="absolute top-0 left-0 w-full -mt-16 text-center">
                <span className={`px-6 py-2 rounded-full font-bold shadow-lg border animate-pop-in ${isHighStakes ? 'bg-yellow-900/80 border-yellow-500 text-white' : 'bg-purple-900/80 border-purple-500 text-white'}`}>
                    {message}
                </span>
            </div>
        )}

        {/* Controls */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
           <div className="flex flex-col gap-2">
              <span className="text-xs text-zinc-500 uppercase tracking-widest">Puntata: <span className="text-white font-bold">{bet}</span></span>
              <div className="flex gap-2 flex-wrap items-center">
                 <button 
                    onClick={setAllIn} 
                    disabled={spinning}
                    className="w-12 h-12 rounded-full border-2 border-yellow-500 bg-yellow-600/20 text-yellow-500 font-bold text-[10px] uppercase hover:bg-yellow-600 hover:text-black transition-all"
                 >
                    ALL IN
                 </button>
                 
                 {isHighStakes ? (
                     [100, 500, 1000, 5000].map(val => (
                        <button
                            key={val}
                            onClick={() => setBet(val)}
                            disabled={spinning}
                            className={`w-12 h-12 rounded-full font-bold text-[10px] border transition-all ${bet === val ? 'bg-yellow-600 border-white text-black scale-110' : 'bg-zinc-800 border-zinc-600 text-yellow-500 hover:bg-zinc-700'}`}
                        >
                            {val}
                        </button>
                     ))
                 ) : (
                    [10, 20, 50, 100].map(val => (
                        <button
                            key={val}
                            onClick={() => setBet(val)}
                            disabled={spinning}
                            className={`w-12 h-12 rounded-full font-bold text-sm border transition-all ${bet === val ? 'bg-purple-600 border-white text-white scale-110' : 'bg-zinc-800 border-zinc-600 text-zinc-400 hover:bg-zinc-700'}`}
                        >
                            {val}
                        </button>
                    ))
                 )}

                 {/* Custom Bet Input */}
                 {isHighStakes && (
                    <div className="flex items-center gap-1 border border-zinc-700 rounded p-1 bg-black/50 ml-2">
                        <input 
                            className="w-16 bg-transparent text-white text-xs px-1 outline-none" 
                            placeholder="Custom..."
                            type="number"
                            value={customBetInput}
                            onChange={(e) => setCustomBetInput(e.target.value)}
                        />
                        <button onClick={handleCustomBet} className="text-[10px] bg-yellow-700 px-2 py-1 rounded text-white font-bold">SET</button>
                    </div>
                 )}
              </div>
           </div>

           <button 
             onClick={spin}
             disabled={spinning}
             className={`w-full md:w-auto px-12 py-4 rounded-xl font-bold text-xl text-white hover:brightness-110 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed transition-all uppercase tracking-widest ${isHighStakes ? 'bg-gradient-to-r from-yellow-700 to-yellow-500 shadow-[0_0_30px_rgba(234,179,8,0.5)]' : 'bg-gradient-to-r from-purple-700 to-purple-500 shadow-[0_0_30px_rgba(168,85,247,0.5)]'}`}
           >
             {spinning ? 'Spinning...' : 'SPIN'}
           </button>
        </div>

        {/* Decorative Side Lights */}
        <div className={`absolute -left-2 top-10 bottom-10 w-1 blur-[2px] animate-pulse ${isHighStakes ? 'bg-yellow-500' : 'bg-purple-500'}`}></div>
        <div className={`absolute -right-2 top-10 bottom-10 w-1 blur-[2px] animate-pulse ${isHighStakes ? 'bg-yellow-500' : 'bg-purple-500'}`}></div>

      </div>

      {/* Paytable hint */}
      <div className="mt-8 flex gap-4 text-xs text-zinc-500">
         <div className="flex items-center gap-1"><Zap size={12}/> x3 = 100x</div>
         <div className="flex items-center gap-1"><DollarSign size={12}/> x3 = 50x</div>
         <div className="flex items-center gap-1"><Star size={12}/> x3 = 20x</div>
      </div>
    </div>
  );
};