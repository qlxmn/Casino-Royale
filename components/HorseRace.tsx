import React, { useState, useEffect, useRef } from 'react';
import { useGame } from '../context/GameContext';
import { Chip } from './ui/Chip';
import { Flag, HelpCircle, Crown } from 'lucide-react';
import { TutorialModal } from './ui/TutorialModal';

const HORSES = [
  { id: 1, name: "Shadowfax", color: "bg-white", textColor: "text-black", border: "border-white" },
  { id: 2, name: "Dark Knight", color: "bg-zinc-800", textColor: "text-white", border: "border-zinc-600" },
  { id: 3, name: "Red Rum", color: "bg-red-600", textColor: "text-white", border: "border-red-500" },
  { id: 4, name: "Purple Rain", color: "bg-purple-600", textColor: "text-white", border: "border-purple-500" },
  { id: 5, name: "Golden Boy", color: "bg-yellow-500", textColor: "text-black", border: "border-yellow-400" },
];

export const HorseRace: React.FC = () => {
  const { balance, updateBalance, checkBankruptcy } = useGame();
  
  const [selectedHorse, setSelectedHorse] = useState<number | null>(null);
  const [betAmount, setBetAmount] = useState(0);
  const [odds, setOdds] = useState<number[]>([]);
  const [positions, setPositions] = useState<number[]>([0,0,0,0,0]);
  const [isRacing, setIsRacing] = useState(false);
  const [winner, setWinner] = useState<number | null>(null);
  const [message, setMessage] = useState("Seleziona un cavallo e piazza la scommessa");
  const [commentary, setCommentary] = useState("");
  const [showTutorial, setShowTutorial] = useState(false);
  
  // High Stakes
  const [isHighStakes, setIsHighStakes] = useState(false);
  const [customBetInput, setCustomBetInput] = useState('');

  const raceInterval = useRef<any>(null);

  useEffect(() => {
    generateOdds();
  }, []);

  const generateOdds = () => {
    const newOdds = HORSES.map(() => parseFloat((Math.random() * 6 + 2).toFixed(1)));
    setOdds(newOdds);
  };

  const toggleHighStakes = () => {
      if (!isRacing && winner === null && betAmount === 0) {
          setIsHighStakes(!isHighStakes);
      } else {
          setMessage("Reset prima di cambiare tavolo.");
      }
  };

  const handleChipClick = (amount: number) => {
    if (balance >= amount) {
        updateBalance(-amount);
        setBetAmount(prev => prev + amount);
    }
  };

  const handleCustomBet = () => {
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

  const handleAllIn = () => {
      if (balance > 0) {
          const all = balance;
          updateBalance(-all);
          setBetAmount(prev => prev + all);
      }
  };

  const clearBet = () => {
    updateBalance(betAmount);
    setBetAmount(0);
  };

  const startRace = () => {
    if (betAmount === 0 || selectedHorse === null) {
        setMessage("Devi selezionare un cavallo e puntare!");
        return;
    }

    setIsRacing(true);
    setWinner(null);
    setPositions([0,0,0,0,0]);
    setMessage("Partiti!");
    
    raceInterval.current = setInterval(() => {
      setPositions(prev => {
        const newPositions = [...prev];
        let raceOver = false;
        let leadingHorse = -1;
        let maxPos = -1;

        for (let i = 0; i < 5; i++) {
          const speedBurst = Math.random() * 3; 
          newPositions[i] += speedBurst;

          if (newPositions[i] > maxPos) {
              maxPos = newPositions[i];
              leadingHorse = i;
          }

          if (newPositions[i] >= 90) { 
             raceOver = true;
          }
        }
        
        if (!raceOver && Math.random() > 0.8) {
             setCommentary(`${HORSES[leadingHorse].name} è in testa!`);
        }

        if (raceOver) {
            clearInterval(raceInterval.current);
            let finalWinner = 0;
            let maxScore = -1;
            newPositions.forEach((pos, idx) => {
                if (pos > maxScore) {
                    maxScore = pos;
                    finalWinner = idx;
                }
            });
            handleRaceEnd(finalWinner);
            return newPositions; 
        }
        
        return newPositions;
      });
    }, 100); 
  };

  const handleRaceEnd = (winnerIdx: number) => {
    setIsRacing(false);
    setWinner(winnerIdx);
    const winningHorseId = HORSES[winnerIdx].id;
    
    setCommentary(`${HORSES[winnerIdx].name} vince la gara!`);

    if (selectedHorse === winningHorseId) {
        const win = Math.floor(betAmount * odds[winnerIdx]);
        updateBalance(win);
        setMessage(`Hai vinto €${win}! (Quota: ${odds[winnerIdx]}x)`);
    } else {
        setMessage("Il tuo cavallo non ha vinto.");
        checkBankruptcy();
    }
  };

  const resetGame = () => {
      setBetAmount(0);
      setPositions([0,0,0,0,0]);
      setWinner(null);
      setMessage("Nuova Gara - Le quote sono cambiate!");
      setCommentary("");
      generateOdds();
  };

  const rules = [
    "Scegli un cavallo dalla lista.",
    "Ogni cavallo ha una 'Quota' (es. 3.5x). Più alta è la quota, più vinci, ma più è rischioso.",
    "Piazza la tua scommessa e premi 'PARTI'.",
    "Se il tuo cavallo arriva primo, vinci la puntata moltiplicata per la quota.",
    "La gara è puramente casuale con elementi di imprevedibilità."
  ];

  return (
    <div className={`flex flex-col items-center min-h-[calc(100vh-80px)] p-4 text-white relative transition-colors duration-1000 ${isHighStakes ? 'bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-yellow-900/20 via-black to-black' : 'bg-[#050505]'}`}>
      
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

      <div className="text-center mb-6 mt-8">
         <h2 className="text-3xl font-bold serif tracking-widest text-white">IPPODROMO <span className={`${isHighStakes ? 'text-yellow-500' : 'text-purple-500'}`}>REALE</span></h2>
         <p className="text-zinc-500 text-sm mt-1">{isRacing ? commentary : "Punta sul vincente"}</p>
      </div>

      {/* The Track */}
      <div className={`w-full max-w-5xl bg-zinc-900 border-y-4 mb-8 relative overflow-hidden rounded-lg ${isHighStakes ? 'border-yellow-700' : 'border-zinc-700'}`}>
         {/* Finish Line */}
         <div className="absolute right-[10%] top-0 bottom-0 w-2 bg-white/20 border-l border-r border-dashed border-white/50 z-0"></div>
         
         {HORSES.map((horse, idx) => (
             <div key={horse.id} className="relative h-16 border-b border-zinc-800 flex items-center">
                 {/* Lane Number */}
                 <div className="absolute left-2 text-zinc-700 font-bold text-xl select-none">{idx+1}</div>
                 
                 {/* Horse Icon */}
                 <div 
                    className="absolute transition-all duration-100 ease-linear z-10 flex flex-col items-center"
                    style={{ left: `${Math.min(positions[idx], 92)}%` }} // Cap at 92% to stay visible
                 >
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center shadow-lg border-2 ${horse.color} ${horse.border}`}>
                        <span className={`font-bold text-xs ${horse.textColor}`}>{horse.id}</span>
                    </div>
                    <div className="text-[10px] text-zinc-400 whitespace-nowrap bg-black/50 px-1 rounded mt-1">{horse.name}</div>
                 </div>
             </div>
         ))}
      </div>

      {/* Message Overlay */}
      <div className="h-12 mb-4">
        {message && <div className="text-xl font-bold text-yellow-400 animate-pulse">{message}</div>}
      </div>

      {/* Betting Area */}
      <div className={`w-full max-w-5xl bg-black border p-6 rounded-xl shadow-2xl ${isHighStakes ? 'border-yellow-900/50 shadow-yellow-900/20' : 'border-purple-900/50'}`}>
         
         {!isRacing && winner === null ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
                {HORSES.map((horse, idx) => (
                    <button 
                        key={horse.id}
                        onClick={() => setSelectedHorse(horse.id)}
                        className={`p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all ${selectedHorse === horse.id ? (isHighStakes ? 'bg-yellow-900/40 border-yellow-500 scale-105' : 'bg-purple-900/40 border-purple-500 scale-105') : 'bg-zinc-900 border-zinc-800 hover:border-zinc-600'}`}
                    >
                        <div className={`w-8 h-8 rounded-full ${horse.color} border ${horse.border}`}></div>
                        <div className="font-bold text-sm">{horse.name}</div>
                        <div className="text-xs text-zinc-400 uppercase tracking-wide">Quota</div>
                        <div className="text-xl font-mono text-yellow-400 font-bold">{odds[idx]}x</div>
                    </button>
                ))}
            </div>
         ) : null}

         {/* Bet Controls */}
         {!isRacing && winner === null && (
             <div className="flex flex-col items-center gap-6 border-t border-white/10 pt-6">
                 <div className="text-lg">
                    Scommessa su Cavallo <span className="font-bold text-purple-400">#{selectedHorse || '?'}</span>: <span className="font-bold text-green-400">€{betAmount}</span>
                 </div>
                 
                 <div className="flex gap-3 flex-wrap justify-center items-center">
                    <button 
                        onClick={handleAllIn} 
                        disabled={balance <= 0}
                        className="w-12 h-12 rounded-full border-4 border-yellow-500 bg-yellow-600/20 text-yellow-500 font-bold text-[10px] uppercase flex items-center justify-center hover:bg-yellow-600 hover:text-black transition-all shadow-[0_0_15px_rgba(234,179,8,0.3)]"
                    >
                        ALL IN
                    </button>
                    {isHighStakes ? (
                         [100, 500, 1000, 5000].map(val => (
                            <Chip key={val} value={val} onClick={() => handleChipClick(val)} disabled={balance < val} />
                        ))
                    ) : (
                        [10, 25, 50, 100, 500].map(val => (
                            <Chip key={val} value={val} onClick={() => handleChipClick(val)} disabled={balance < val} />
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

                 <div className="flex gap-4">
                    <button onClick={clearBet} disabled={betAmount === 0} className="px-6 py-2 rounded bg-red-900 text-white hover:bg-red-800 font-bold">RESET</button>
                    <button onClick={startRace} disabled={betAmount === 0 || !selectedHorse} className="px-12 py-2 rounded bg-green-600 text-white hover:bg-green-500 font-bold shadow-[0_0_20px_rgba(34,197,94,0.4)] uppercase tracking-widest">PARTI</button>
                 </div>
             </div>
         )}

         {/* Winner Controls */}
         {winner !== null && (
             <div className="flex justify-center pt-4">
                 <button onClick={resetGame} className={`px-8 py-3 rounded-lg font-bold shadow-lg flex items-center gap-2 text-white ${isHighStakes ? 'bg-yellow-600 hover:bg-yellow-500' : 'bg-purple-600 hover:bg-purple-500'}`}>
                    <Flag size={18} /> Nuova Gara
                 </button>
             </div>
         )}
      </div>

    </div>
  );
};