import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { Chip } from './ui/Chip';
import { RouletteBet } from '../types';
import { X, HelpCircle, Crown } from 'lucide-react';
import { TutorialModal } from './ui/TutorialModal';

// Roulette Numbers (European)
const WHEEL_NUMBERS = [
  0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26
];

const RED_NUMBERS = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];
const BLACK_NUMBERS = [2, 4, 6, 8, 10, 11, 13, 15, 17, 20, 22, 24, 26, 28, 29, 31, 33, 35];

export const Roulette: React.FC = () => {
  const { balance, updateBalance, checkBankruptcy } = useGame();
  
  const [bets, setBets] = useState<RouletteBet[]>([]);
  const [selectedChip, setSelectedChip] = useState(5);
  const [spinning, setSpinning] = useState(false);
  const [lastResult, setLastResult] = useState<number | null>(null);
  const [rotation, setRotation] = useState(0);
  const [showResultOverlay, setShowResultOverlay] = useState(false);
  const [winAmount, setWinAmount] = useState(0);
  const [showTutorial, setShowTutorial] = useState(false);

  // High Stakes
  const [isHighStakes, setIsHighStakes] = useState(false);
  const [customChipInput, setCustomChipInput] = useState('');

  const totalBet = bets.reduce((acc, bet) => acc + bet.amount, 0);

  const getNumberColorClass = (num: number) => {
    if (num === 0) return 'text-green-500';
    return RED_NUMBERS.includes(num) ? 'text-red-500' : 'text-white';
  };

  const getBgColor = (num: number) => {
    if (num === 0) return 'bg-green-700/80 hover:bg-green-600';
    return RED_NUMBERS.includes(num) ? 'bg-red-700/80 hover:bg-red-600' : 'bg-slate-800/80 hover:bg-slate-700';
  };

  const toggleHighStakes = () => {
      if (bets.length === 0 && !spinning) {
          setIsHighStakes(!isHighStakes);
          setSelectedChip(isHighStakes ? 5 : 100); // Default chip for mode
      } else {
          alert("Pulisci il tavolo prima di cambiare modalità.");
      }
  };

  const handleCustomChipSet = () => {
      const val = parseInt(customChipInput);
      if (!isNaN(val) && val > 0) {
          setSelectedChip(val);
          setCustomChipInput('');
      }
  };

  const handleBet = (type: RouletteBet['type'], value: string | number) => {
    if (spinning) return;
    
    // Logic: if selectedChip is -1, it means "All In"
    let amountToBet = selectedChip;
    
    if (amountToBet === -1) {
        amountToBet = balance;
        if (amountToBet <= 0) {
            alert("Non hai fondi per l'All In!");
            return;
        }
    } else {
        if (balance < amountToBet) {
            alert("Fondi insufficienti!");
            return;
        }
    }

    updateBalance(-amountToBet);
    
    setBets(prev => {
      const existing = prev.find(b => b.type === type && b.value === value);
      if (existing) {
        return prev.map(b => b === existing ? { ...b, amount: b.amount + amountToBet } : b);
      }
      return [...prev, { type, value, amount: amountToBet }];
    });

    // If it was an ALL IN, revert selected chip to normal to avoid accidental double all in
    if (selectedChip === -1) setSelectedChip(isHighStakes ? 100 : 5);
  };

  const clearBets = () => {
    if (spinning) return;
    updateBalance(totalBet);
    setBets([]);
    setLastResult(null);
    setShowResultOverlay(false);
  };

  const spinWheel = () => {
    if (totalBet === 0) return;
    
    setSpinning(true);
    setShowResultOverlay(false);
    
    const randomIndex = Math.floor(Math.random() * WHEEL_NUMBERS.length);
    const resultNumber = WHEEL_NUMBERS[randomIndex];
    
    const newRotation = rotation + 1440 + (Math.random() * 360);
    setRotation(newRotation);

    setTimeout(() => {
      setLastResult(resultNumber);
      setSpinning(false);
      calculateWinnings(resultNumber);
      setShowResultOverlay(true);
    }, 3000);
  };

  const calculateWinnings = (result: number) => {
    let winnings = 0;
    
    bets.forEach(bet => {
      let win = false;
      let multiplier = 0;

      if (bet.type === 'number' && bet.value === result) {
        win = true; multiplier = 35;
      } else if (bet.type === 'color') {
        const isRed = RED_NUMBERS.includes(result);
        const isBlack = BLACK_NUMBERS.includes(result);
        if ((bet.value === 'red' && isRed) || (bet.value === 'black' && isBlack)) {
          win = true; multiplier = 1;
        }
      } else if (bet.type === 'parity' && result !== 0) {
        const isEven = result % 2 === 0;
        if ((bet.value === 'even' && isEven) || (bet.value === 'odd' && !isEven)) {
          win = true; multiplier = 1;
        }
      } else if (bet.type === 'half' && result !== 0) {
         if ((bet.value === '1-18' && result <= 18) || (bet.value === '19-36' && result >= 19)) {
           win = true; multiplier = 1;
         }
      } else if (bet.type === 'dozen' && result !== 0) {
        if (bet.value === '1st 12' && result <= 12) win = true;
        if (bet.value === '2nd 12' && result > 12 && result <= 24) win = true;
        if (bet.value === '3rd 12' && result > 24) win = true;
        if (win) multiplier = 2;
      }

      if (win) {
        winnings += bet.amount * (multiplier + 1);
      }
    });

    if (winnings > 0) {
      updateBalance(winnings);
    } else {
      checkBankruptcy();
    }
    
    setWinAmount(winnings);
    setBets([]); 
  };

  const rules = [
    "Scegli una fiches e clicca sul tavolo per piazzare la puntata.",
    "Numeri singoli pagano 35:1.",
    "Rosso/Nero, Pari/Dispari, Alto/Basso pagano 1:1.",
    "Dozzine pagano 2:1.",
    "Lo Zero è verde e vince solo se puntato direttamente.",
    "Clicca su 'ALL IN' per selezionare una fiches che vale tutto il tuo saldo."
  ];

  return (
    <div className={`flex flex-col items-center min-h-[calc(100vh-80px)] text-white relative overflow-hidden transition-colors duration-1000 ${isHighStakes ? 'bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-yellow-900/20 via-black to-black' : 'bg-[#0a0510]'}`}>
      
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

      <TutorialModal isOpen={showTutorial} onClose={() => setShowTutorial(false)} title="Regole Roulette" rules={rules} />

      {/* Visual Overlay for Result */}
      {showResultOverlay && lastResult !== null && (
        <div className="absolute inset-0 z-40 bg-black/80 backdrop-blur-sm flex items-center justify-center animate-pop-in" onClick={() => setShowResultOverlay(false)}>
            <div className={`bg-zinc-900 border-2 p-8 rounded-2xl flex flex-col items-center shadow-2xl max-w-sm w-full relative ${isHighStakes ? 'border-yellow-500 shadow-yellow-500/50' : 'border-purple-500 shadow-purple-500/50'}`}>
                <button onClick={() => setShowResultOverlay(false)} className="absolute top-2 right-2 text-zinc-500 hover:text-white"><X /></button>
                <h3 className="text-zinc-400 uppercase tracking-widest text-sm mb-4">Risultato</h3>
                
                <div className={`text-8xl font-bold font-mono mb-2 ${getNumberColorClass(lastResult)} drop-shadow-lg`}>
                    {lastResult}
                </div>
                
                <div className="flex gap-2 mb-6 text-sm uppercase font-bold text-zinc-400">
                    {lastResult === 0 ? (
                        <span className="text-green-500">Zero</span>
                    ) : (
                        <>
                            <span>{lastResult % 2 === 0 ? 'Pari' : 'Dispari'}</span>
                            <span>•</span>
                            <span className={RED_NUMBERS.includes(lastResult) ? 'text-red-500' : 'text-slate-300'}>
                                {RED_NUMBERS.includes(lastResult) ? 'Rosso' : 'Nero'}
                            </span>
                        </>
                    )}
                </div>

                {winAmount > 0 ? (
                    <div className="bg-green-900/50 border border-green-500 text-green-400 px-6 py-2 rounded-full font-bold text-xl animate-bounce">
                        Vinti €{winAmount}
                    </div>
                ) : (
                    <div className="text-zinc-500 font-light">Nessuna vincita</div>
                )}
                
                <p className="mt-8 text-xs text-zinc-600">Clicca ovunque per chiudere</p>
            </div>
        </div>
      )}

      {/* Wheel Area */}
      <div className={`py-8 w-full bg-gradient-to-b to-transparent flex justify-center border-b ${isHighStakes ? 'from-yellow-900/20 border-yellow-900/30' : 'from-purple-900/20 border-purple-900/30'}`}>
         <div className="relative w-64 h-64">
            <div 
              className="w-full h-full rounded-full border-4 border-zinc-700 bg-black shadow-2xl relative overflow-hidden flex items-center justify-center transition-transform duration-[3000ms] ease-out"
              style={{ transform: `rotate(${rotation}deg)` }}
            >
               <div className="absolute inset-0 border-[20px] border-zinc-900 rounded-full"></div>
               <div className="absolute inset-0 border-2 border-dashed border-white/10 rounded-full animate-spin-slow"></div>
               {/* Center Hub */}
               <div className={`w-16 h-16 bg-gradient-to-br rounded-full z-10 shadow-lg flex items-center justify-center border ${isHighStakes ? 'from-yellow-600 to-yellow-900 border-yellow-400' : 'from-purple-600 to-purple-900 border-purple-400'}`}>
                    <div className="w-2 h-2 bg-white rounded-full"></div>
               </div>
               
               {/* Decorative Spokes */}
               <div className="absolute w-full h-[1px] bg-white/10 top-1/2"></div>
               <div className="absolute h-full w-[1px] bg-white/10 left-1/2"></div>
            </div>
            {/* Pointer */}
            <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-4 h-6 bg-white z-20" style={{ clipPath: 'polygon(100% 0, 0 0, 50% 100%)' }}></div>
         </div>
      </div>

      {/* Betting Board */}
      <div className="w-full max-w-5xl px-2 py-8 mb-32 overflow-x-auto">
        <div className={`min-w-[700px] p-6 rounded-xl border backdrop-blur-sm ${isHighStakes ? 'bg-yellow-900/10 border-yellow-900/50' : 'bg-purple-900/20 border-purple-900/50'}`}>
          
          {/* Numbers Grid */}
          <div className="grid grid-cols-[60px_repeat(12,1fr)] gap-1 mb-2">
             <button 
                className={`row-span-3 rounded font-bold text-white border border-white/5 hover:border-white/30 transition-all flex items-center justify-center ${getBgColor(0)} relative group`}
                onClick={() => handleBet('number', 0)}
             >
                0
                {bets.find(b => b.type === 'number' && b.value === 0) && (
                   <div className="absolute z-10 w-6 h-6 bg-yellow-400 rounded-full text-black text-xs flex items-center justify-center -top-2 -right-2 shadow-md">{bets.filter(b => b.type === 'number' && b.value === 0).reduce((a,b)=>a+b.amount,0)}</div>
                )}
             </button>

             {/* Manual Grid Construction for Correct Layout */}
             <div className="col-span-12 grid grid-rows-3 grid-cols-12 gap-1">
                {[3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36,
                  2, 5, 8, 11, 14, 17, 20, 23, 26, 29, 32, 35,
                  1, 4, 7, 10, 13, 16, 19, 22, 25, 28, 31, 34].map(num => (
                    <button 
                      key={num} 
                      className={`h-14 rounded font-medium text-white border border-white/5 hover:border-white/30 transition-all flex items-center justify-center relative ${getBgColor(num)} ${lastResult === num ? 'ring-2 ring-yellow-400 z-10' : ''}`}
                      onClick={() => handleBet('number', num)}
                    >
                      {num}
                      {bets.find(b => b.type === 'number' && b.value === num) && (
                        <div className="absolute z-10 w-5 h-5 bg-yellow-400 rounded-full text-black text-[10px] flex items-center justify-center -top-2 -right-2 shadow-md">
                            {bets.filter(b => b.type === 'number' && b.value === num).reduce((a,b)=>a+b.amount,0)}
                        </div>
                      )}
                    </button>
                ))}
             </div>
          </div>

          {/* Dozens */}
          <div className="grid grid-cols-[60px_repeat(3,1fr)] gap-1 mb-1">
             <div className="bg-transparent"></div>
             {['1st 12', '2nd 12', '3rd 12'].map(d => (
                <button 
                    key={d} 
                    className={`h-12 border border-white/10 text-white rounded uppercase text-xs font-bold relative tracking-wider ${isHighStakes ? 'bg-yellow-900/40 hover:bg-yellow-800' : 'bg-purple-900/40 hover:bg-purple-800'}`}
                    onClick={() => handleBet('dozen', d)}
                >
                    {d}
                    {bets.find(b => b.type === 'dozen' && b.value === d) && (
                        <div className="absolute z-10 w-5 h-5 bg-yellow-400 rounded-full text-black text-[10px] flex items-center justify-center -top-2 -right-2">
                            {bets.filter(b => b.type === 'dozen' && b.value === d).reduce((a,b)=>a+b.amount,0)}
                        </div>
                    )}
                </button>
             ))}
          </div>

          {/* Outside Bets */}
          <div className="grid grid-cols-[60px_repeat(6,1fr)] gap-1">
              <div className="bg-transparent"></div>
              {['1-18', 'even', 'red', 'black', 'odd', '19-36'].map(val => {
                  let type: RouletteBet['type'] = 'half';
                  let display = val;
                  let color = isHighStakes ? 'bg-yellow-900/40 hover:bg-yellow-800' : 'bg-purple-900/40 hover:bg-purple-800';
                  
                  if (val === 'red') { type = 'color'; display = 'ROSSO'; color = 'bg-red-900/80 hover:bg-red-800'; }
                  else if (val === 'black') { type = 'color'; display = 'NERO'; color = 'bg-black/80 hover:bg-zinc-900'; }
                  else if (val === 'even') { type = 'parity'; display = 'PARI'; }
                  else if (val === 'odd') { type = 'parity'; display = 'DISPARI'; }
                  
                  return (
                      <button key={val} className={`h-12 border border-white/10 text-white text-xs font-bold rounded relative uppercase ${color}`} onClick={() => handleBet(type, val)}>
                          {display}
                          {bets.find(b => b.type === type && b.value === val) && <div className="absolute top-1 right-1 w-2 h-2 bg-yellow-400 rounded-full"></div>}
                      </button>
                  );
              })}
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className={`fixed bottom-0 w-full max-w-5xl bg-black border-t p-4 flex flex-col md:flex-row items-center justify-between gap-4 z-30 shadow-[0_-10px_30px_rgba(0,0,0,0.8)] ${isHighStakes ? 'border-yellow-900' : 'border-purple-900'}`}>
         <div className="flex gap-2 items-center flex-wrap justify-center">
            <button 
                onClick={() => setSelectedChip(-1)} 
                className={`w-12 h-12 rounded-full border-4 border-yellow-500 bg-yellow-600/20 text-yellow-500 font-bold text-[10px] uppercase flex items-center justify-center hover:bg-yellow-600 hover:text-black transition-all shadow-[0_0_15px_rgba(234,179,8,0.3)] ${selectedChip === -1 ? 'ring-4 ring-yellow-300 scale-110' : ''}`}
            >
                ALL IN
            </button>
            {/* Chips */}
            {isHighStakes ? (
                [100, 500, 1000, 5000, 10000].map(val => (
                    <Chip key={val} value={val} onClick={() => setSelectedChip(val)} selected={selectedChip === val} disabled={spinning} />
                ))
            ) : (
                [5, 10, 25, 50, 100].map(val => (
                    <Chip key={val} value={val} onClick={() => setSelectedChip(val)} selected={selectedChip === val} disabled={spinning} />
                ))
            )}

            {/* Custom Chip Input */}
            {isHighStakes && (
                <div className="flex items-center gap-1 ml-2 bg-zinc-900 border border-zinc-700 rounded p-1">
                    <input 
                        className="w-16 bg-transparent text-white text-xs px-1 outline-none" 
                        placeholder="Valore..."
                        type="number"
                        value={customChipInput}
                        onChange={(e) => setCustomChipInput(e.target.value)}
                    />
                    <button onClick={handleCustomChipSet} className="text-[10px] bg-yellow-700 px-2 py-1 rounded text-white font-bold">SET</button>
                </div>
            )}

            {/* Current Selection Indicator if Custom */}
            {!([5,10,25,50,100, 100, 500, 1000, 5000, 10000, -1].includes(selectedChip)) && (
                <div className="w-12 h-12 rounded-full border-4 border-white bg-zinc-700 flex items-center justify-center font-bold text-xs">
                    {selectedChip}
                </div>
            )}
         </div>

         <div className="text-xl font-mono text-white">
             Puntata: <span className={`${isHighStakes ? 'text-yellow-400' : 'text-purple-400'}`}>€{totalBet}</span>
         </div>
         <div className="flex gap-2">
            <button 
                onClick={clearBets} 
                disabled={spinning || totalBet === 0} 
                className="px-6 py-3 rounded bg-zinc-800 text-zinc-300 font-bold hover:bg-zinc-700 disabled:opacity-50 text-sm uppercase tracking-wide"
            >
                PULISCI
            </button>
            <button 
                onClick={spinWheel} 
                disabled={spinning || totalBet === 0} 
                className={`px-10 py-3 rounded text-white font-bold disabled:opacity-50 shadow-lg text-sm uppercase tracking-wide transition-all hover:scale-105 ${isHighStakes ? 'bg-yellow-600 hover:bg-yellow-500 shadow-yellow-500/40' : 'bg-purple-600 hover:bg-purple-500 shadow-purple-500/40'}`}
            >
                {spinning ? '...' : 'GIRA'}
            </button>
         </div>
      </div>

    </div>
  );
};