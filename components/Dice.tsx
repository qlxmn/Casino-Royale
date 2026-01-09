import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { Chip } from './ui/Chip';
import { HelpCircle, Dices, Crown } from 'lucide-react';
import { TutorialModal } from './ui/TutorialModal';

const Die: React.FC<{ value: number }> = ({ value }) => {
    // Dot positions based on value 1-6
    const dots = {
        1: ['justify-center items-center'],
        2: ['justify-start items-start', 'justify-end items-end'],
        3: ['justify-start items-start', 'justify-center items-center', 'justify-end items-end'],
        4: ['justify-start items-start', 'justify-end items-start', 'justify-start items-end', 'justify-end items-end'],
        5: ['justify-start items-start', 'justify-end items-start', 'justify-center items-center', 'justify-start items-end', 'justify-end items-end'],
        6: ['justify-start items-start', 'justify-end items-start', 'justify-start items-center', 'justify-end items-center', 'justify-start items-end', 'justify-end items-end']
    };

    return (
        <div className="w-20 h-20 bg-white rounded-xl shadow-[inset_0_0_10px_rgba(0,0,0,0.2)] border border-zinc-200 grid grid-cols-3 grid-rows-3 p-2 gap-1">
             {/* This simple grid approach works for standard die faces if we map indices to cells, but let's use flex positioning logic or just absolute dots */}
             {/* Simpler Approach: Flex/Grid specific per face */}
             <div className="col-span-3 row-span-3 relative">
                 {value === 1 && <div className="absolute inset-0 flex items-center justify-center"><div className="w-4 h-4 bg-black rounded-full"></div></div>}
                 {value === 2 && <><div className="absolute top-0 left-0 w-4 h-4 bg-black rounded-full"></div><div className="absolute bottom-0 right-0 w-4 h-4 bg-black rounded-full"></div></>}
                 {value === 3 && <><div className="absolute top-0 left-0 w-4 h-4 bg-black rounded-full"></div><div className="absolute inset-0 m-auto w-4 h-4 bg-black rounded-full"></div><div className="absolute bottom-0 right-0 w-4 h-4 bg-black rounded-full"></div></>}
                 {value === 4 && <><div className="absolute top-0 left-0 w-4 h-4 bg-black rounded-full"></div><div className="absolute top-0 right-0 w-4 h-4 bg-black rounded-full"></div><div className="absolute bottom-0 left-0 w-4 h-4 bg-black rounded-full"></div><div className="absolute bottom-0 right-0 w-4 h-4 bg-black rounded-full"></div></>}
                 {value === 5 && <><div className="absolute top-0 left-0 w-4 h-4 bg-black rounded-full"></div><div className="absolute top-0 right-0 w-4 h-4 bg-black rounded-full"></div><div className="absolute inset-0 m-auto w-4 h-4 bg-black rounded-full"></div><div className="absolute bottom-0 left-0 w-4 h-4 bg-black rounded-full"></div><div className="absolute bottom-0 right-0 w-4 h-4 bg-black rounded-full"></div></>}
                 {value === 6 && <><div className="absolute top-0 left-0 w-4 h-4 bg-black rounded-full"></div><div className="absolute top-0 right-0 w-4 h-4 bg-black rounded-full"></div><div className="absolute top-1/2 -translate-y-1/2 left-0 w-4 h-4 bg-black rounded-full"></div><div className="absolute top-1/2 -translate-y-1/2 right-0 w-4 h-4 bg-black rounded-full"></div><div className="absolute bottom-0 left-0 w-4 h-4 bg-black rounded-full"></div><div className="absolute bottom-0 right-0 w-4 h-4 bg-black rounded-full"></div></>}
             </div>
        </div>
    );
};

export const Dice: React.FC = () => {
  const { balance, updateBalance, checkBankruptcy } = useGame();
  
  const [betAmount, setBetAmount] = useState(0);
  const [betType, setBetType] = useState<'low' | 'seven' | 'high' | null>(null);
  
  const [dice, setDice] = useState([1, 1]);
  const [rolling, setRolling] = useState(false);
  const [message, setMessage] = useState('Scegli su cosa puntare.');
  const [showTutorial, setShowTutorial] = useState(false);
  const [winAmount, setWinAmount] = useState(0);

  // High Stakes
  const [isHighStakes, setIsHighStakes] = useState(false);
  const [customBetInput, setCustomBetInput] = useState('');

  const toggleHighStakes = () => {
    if (betAmount === 0 && !rolling) {
        setIsHighStakes(!isHighStakes);
    } else {
        setMessage("Pulisci il tavolo prima di cambiare modalità.");
    }
  };

  const placeChip = (amount: number) => {
    if (balance >= amount) {
        if (!betType) {
            setMessage("Seleziona prima 'Sotto 7', '7', o 'Sopra 7'!");
            return;
        }
        updateBalance(-amount);
        setBetAmount(prev => prev + amount);
    }
  };

  const handleCustomBet = () => {
    if (!betType) {
        setMessage("Seleziona prima l'opzione di scommessa!");
        return;
    }
    const val = parseInt(customBetInput);
    if (!isNaN(val) && val > 0) {
        if (balance >= val) {
            updateBalance(-val);
            setBetAmount(prev => prev + val);
            setCustomBetInput('');
        } else {
            setMessage("Fondi insufficienti");
        }
    }
  };

  const selectBetType = (type: 'low' | 'seven' | 'high') => {
      if (betAmount > 0 && betType !== type) {
          setMessage("Hai già puntato su un'altra opzione. Pulisci prima.");
          return;
      }
      setBetType(type);
      setMessage(`Punta su: ${type === 'low' ? 'Sotto 7' : type === 'high' ? 'Sopra 7' : 'Esattamente 7'}`);
  };

  const handleAllIn = () => {
    if (balance > 0) {
        if (!betType) {
            setMessage("Seleziona prima l'opzione di scommessa!");
            return;
        }
        const all = balance;
        updateBalance(-all);
        setBetAmount(prev => prev + all);
    }
  };

  const clearBet = () => {
    updateBalance(betAmount);
    setBetAmount(0);
    setBetType(null);
    setMessage('Scegli su cosa puntare.');
    setWinAmount(0);
  };

  const roll = () => {
      if (betAmount === 0 || !betType) return;
      
      setRolling(true);
      setWinAmount(0);
      
      // Animation loop
      let counter = 0;
      const interval = setInterval(() => {
          setDice([Math.ceil(Math.random() * 6), Math.ceil(Math.random() * 6)]);
          counter++;
          if (counter > 10) {
              clearInterval(interval);
              finishRoll();
          }
      }, 100);
  };

  const finishRoll = () => {
      setRolling(false);
      const d1 = Math.ceil(Math.random() * 6);
      const d2 = Math.ceil(Math.random() * 6);
      setDice([d1, d2]);
      
      const sum = d1 + d2;
      let won = false;
      let multiplier = 0;

      if (betType === 'low' && sum < 7) {
          won = true; multiplier = 2; // 1:1 payout (get bet back + win amount)
      } else if (betType === 'high' && sum > 7) {
          won = true; multiplier = 2;
      } else if (betType === 'seven' && sum === 7) {
          won = true; multiplier = 5; // 4:1 payout usually
      }

      if (won) {
          const win = betAmount * multiplier;
          updateBalance(win);
          setWinAmount(win - betAmount);
          setMessage(`Hai vinto! Somma: ${sum}`);
      } else {
          setMessage(`Hai perso. Somma: ${sum}`);
          checkBankruptcy();
      }
      
      // Auto clear for next round logic handled by user clicking clear or adding more bets
      setTimeout(() => {
          setBetAmount(0);
          setBetType(null);
      }, 3000);
  };

  const rules = [
    "Scommetti sulla somma dei due dadi.",
    "UNDER 7: Vinci se la somma è tra 2 e 6 (Paga 1:1).",
    "EXACT 7: Vinci se la somma è esattamente 7 (Paga 4:1).",
    "OVER 7: Vinci se la somma è tra 8 e 12 (Paga 1:1).",
    "Seleziona l'opzione, poi aggiungi le fiches."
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

      <div className="text-center mb-12 mt-8">
        <h2 className={`text-4xl font-bold serif tracking-widest flex items-center justify-center gap-3 ${isHighStakes ? 'text-yellow-500' : 'text-orange-500'}`}>
             <Dices size={40} /> 7 UP 7 DOWN
        </h2>
      </div>

      {/* Dice Display */}
      <div className="flex gap-8 mb-12 transform scale-125">
         <div className={`transition-transform duration-100 ${rolling ? 'rotate-12' : ''}`}>
             <Die value={dice[0]} />
         </div>
         <div className={`transition-transform duration-100 ${rolling ? '-rotate-12' : ''}`}>
             <Die value={dice[1]} />
         </div>
      </div>

      {/* Betting Options */}
      <div className="flex gap-4 mb-8 w-full max-w-2xl px-4">
          <button 
            onClick={() => selectBetType('low')} 
            className={`flex-1 py-8 rounded-xl border-2 flex flex-col items-center transition-all ${betType === 'low' ? 'bg-orange-600/20 border-orange-500 shadow-[0_0_20px_rgba(249,115,22,0.3)]' : 'bg-zinc-900 border-zinc-800 hover:border-zinc-600'}`}
          >
              <span className="text-2xl font-bold">2 - 6</span>
              <span className="text-xs uppercase text-zinc-400">Paga 1:1</span>
              {betType === 'low' && betAmount > 0 && <div className="mt-2 bg-yellow-500 text-black px-3 rounded-full text-sm font-bold">€{betAmount}</div>}
          </button>

          <button 
            onClick={() => selectBetType('seven')} 
            className={`flex-1 py-8 rounded-xl border-2 flex flex-col items-center transition-all ${betType === 'seven' ? 'bg-green-600/20 border-green-500 shadow-[0_0_20px_rgba(34,197,94,0.3)]' : 'bg-zinc-900 border-zinc-800 hover:border-zinc-600'}`}
          >
              <span className="text-2xl font-bold">7</span>
              <span className="text-xs uppercase text-zinc-400">Paga 4:1</span>
              {betType === 'seven' && betAmount > 0 && <div className="mt-2 bg-yellow-500 text-black px-3 rounded-full text-sm font-bold">€{betAmount}</div>}
          </button>

          <button 
            onClick={() => selectBetType('high')} 
            className={`flex-1 py-8 rounded-xl border-2 flex flex-col items-center transition-all ${betType === 'high' ? 'bg-orange-600/20 border-orange-500 shadow-[0_0_20px_rgba(249,115,22,0.3)]' : 'bg-zinc-900 border-zinc-800 hover:border-zinc-600'}`}
          >
              <span className="text-2xl font-bold">8 - 12</span>
              <span className="text-xs uppercase text-zinc-400">Paga 1:1</span>
              {betType === 'high' && betAmount > 0 && <div className="mt-2 bg-yellow-500 text-black px-3 rounded-full text-sm font-bold">€{betAmount}</div>}
          </button>
      </div>

      <div className="h-8 mb-8 text-xl font-bold text-white">{message}</div>

      {/* Controls */}
      <div className={`w-full max-w-2xl bg-black p-6 border-t rounded-t-xl ${isHighStakes ? 'border-yellow-900/50' : 'border-orange-900/50'}`}>
          <div className="flex flex-col items-center gap-4">
             <div className="flex gap-4 flex-wrap justify-center items-center">
                <button 
                    onClick={handleAllIn} 
                    disabled={balance <= 0}
                    className="w-12 h-12 rounded-full border-4 border-yellow-500 bg-yellow-600/20 text-yellow-500 font-bold text-[10px] uppercase flex items-center justify-center hover:bg-yellow-600 hover:text-black transition-all"
                >
                    ALL IN
                </button>
                {isHighStakes ? (
                    [100, 500, 1000, 5000].map(val => (
                        <Chip key={val} value={val} onClick={() => placeChip(val)} disabled={balance < val} />
                    ))
                ) : (
                    [10, 25, 50, 100].map(val => (
                        <Chip key={val} value={val} onClick={() => placeChip(val)} disabled={balance < val} />
                    ))
                )}

                {isHighStakes && (
                    <div className="flex items-center gap-2 border border-zinc-700 rounded-lg p-1 bg-zinc-900 ml-4">
                        <input 
                            type="number" 
                            placeholder="Cifra..." 
                            className="w-24 bg-transparent text-white text-sm px-2 outline-none"
                            value={customBetInput}
                            onChange={(e) => setCustomBetInput(e.target.value)}
                        />
                        <button 
                            onClick={handleCustomBet}
                            className="px-3 py-1 bg-yellow-700 hover:bg-yellow-600 text-xs font-bold rounded text-white"
                        >
                            PUNTA
                        </button>
                    </div>
                )}
             </div>
             <div className="flex gap-4 mt-2">
                 <button onClick={clearBet} disabled={betAmount === 0 || rolling} className="px-6 py-3 bg-zinc-800 rounded text-zinc-300 font-bold hover:bg-zinc-700 disabled:opacity-50 text-sm uppercase tracking-wide">Pulisci</button>
                 <button 
                    onClick={roll} 
                    disabled={betAmount === 0 || rolling} 
                    className={`px-12 py-3 rounded text-white font-bold disabled:opacity-50 shadow-lg text-sm uppercase tracking-widest transition-transform hover:scale-105 ${isHighStakes ? 'bg-yellow-600 hover:bg-yellow-500 shadow-yellow-500/40' : 'bg-orange-600 hover:bg-orange-500 shadow-orange-500/40'}`}
                 >
                    LANCIA
                 </button>
             </div>
          </div>
      </div>

    </div>
  );
};