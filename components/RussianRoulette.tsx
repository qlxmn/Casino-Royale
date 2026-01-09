import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { Chip } from './ui/Chip';
import { HelpCircle, Skull, Crown } from 'lucide-react';
import { TutorialModal } from './ui/TutorialModal';

export const RussianRoulette: React.FC = () => {
  const { balance, updateBalance, checkBankruptcy } = useGame();
  
  const [bet, setBet] = useState(0);
  const [inGame, setInGame] = useState(false);
  const [round, setRound] = useState(0);
  const [currentMultiplier, setCurrentMultiplier] = useState(1);
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [message, setMessage] = useState('Piazza la scommessa per sfidare la sorte.');
  const [gameOver, setGameOver] = useState(false);
  const [showTutorial, setShowTutorial] = useState(false);

  // High Stakes
  const [isHighStakes, setIsHighStakes] = useState(false);
  const [customBetInput, setCustomBetInput] = useState('');

  const toggleHighStakes = () => {
    if (!inGame && bet === 0) {
        setIsHighStakes(!isHighStakes);
    } else {
        setMessage("Impossibile cambiare durante il gioco.");
    }
  };

  const placeBet = (amount: number) => {
    if (balance >= amount) {
      updateBalance(-amount);
      setBet(prev => prev + amount);
    }
  };

  const handleCustomBet = () => {
    const val = parseInt(customBetInput);
    if (!isNaN(val) && val > 0) {
        if (balance >= val) {
            updateBalance(-val);
            setBet(prev => prev + val);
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
      setBet(prev => prev + all);
    }
  };

  const clearBet = () => {
    updateBalance(bet);
    setBet(0);
  };

  const startGame = () => {
      setInGame(true);
      setRound(1);
      setCurrentMultiplier(1);
      setGameOver(false);
      setMessage('La pistola è carica. Premi il grilletto.');
      setRotation(0); // Reset rotation visual
  };

  const pullTrigger = () => {
      setSpinning(true);
      setMessage('...');
      
      // Calculate physics based spin
      // Spin at least 3 times (1080 deg) + random chamber offset (0, 60, 120...)
      const spins = Math.floor(Math.random() * 5) + 3; // 3 to 7 full spins
      const randomChamber = Math.floor(Math.random() * 6);
      const chamberOffset = randomChamber * 60; 
      
      // Ensure we always spin forward significantly
      const newRotation = rotation + (spins * 360) + chamberOffset;
      setRotation(newRotation);

      // Duration must match CSS transition
      setTimeout(() => {
          setSpinning(false);
          
          // Logic: Random death chance (1/6)
          const isDead = Math.random() < (1/6);

          if (isDead) {
              setGameOver(true);
              setInGame(false);
              setMessage('BANG! Hai perso tutto.');
              setBet(0);
              checkBankruptcy();
          } else {
              const nextMult = parseFloat((currentMultiplier * 1.3).toFixed(2));
              setCurrentMultiplier(nextMult);
              setRound(prev => prev + 1);
              setMessage('CLICK. Sei sopravvissuto.');
          }
      }, 3000); // 3 seconds spin time
  };

  const cashOut = () => {
      const win = Math.floor(bet * currentMultiplier);
      updateBalance(win);
      setMessage(`Hai incassato €${win}`);
      setInGame(false);
      setBet(0);
  };

  const rules = [
    "Piazza una scommessa.",
    "C'è 1 proiettile su 6 camere (16.6% di probabilità di perdere).",
    "Premi il grilletto. Se sopravvivi, il tuo moltiplicatore aumenta di x1.3.",
    "Puoi incassare (Cash Out) in qualsiasi momento tra i turni.",
    "Se parte il colpo (BANG), perdi tutta la scommessa."
  ];

  return (
    <div className={`flex flex-col items-center justify-center min-h-[calc(100vh-80px)] p-4 text-white relative overflow-hidden transition-colors duration-1000 ${isHighStakes ? 'bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-yellow-900/20 via-black to-black' : 'bg-[#050505]'}`}>
      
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

      <div className="text-center mb-12 z-10 mt-8">
        <h2 className={`text-4xl font-bold serif tracking-widest flex items-center justify-center gap-3 ${isHighStakes ? 'text-yellow-100' : 'text-zinc-100'}`}>
            <Skull className="text-red-600" size={40} /> ROULETTE RUSSA
        </h2>
        <p className="text-zinc-500 mt-2 font-mono uppercase tracking-widest">{inGame ? `Round ${round}` : 'Sopravvivenza'}</p>
      </div>

      {/* Game Visual */}
      <div className="relative w-72 h-72 mb-12 flex items-center justify-center z-10">
          
          {/* Static Marker for "Hammer" position (Top) */}
          <div className="absolute -top-6 w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-t-[20px] border-t-red-600 z-20 drop-shadow-[0_0_10px_rgba(220,38,38,0.8)]"></div>

          {/* Cylinder Graphic */}
          <div 
            className={`w-full h-full rounded-full border-[4px] relative shadow-2xl ${isHighStakes ? 'border-yellow-700 bg-zinc-900' : 'border-zinc-800 bg-zinc-900'}`}
            style={{ 
                transform: `rotate(${rotation}deg)`,
                transition: spinning ? 'transform 3s cubic-bezier(0.15, 0.85, 0.35, 1)' : 'none'
            }}
          >
             {/* Chambers */}
             {[0, 60, 120, 180, 240, 300].map((deg, i) => (
                 <div 
                    key={i} 
                    className="absolute top-1/2 left-1/2 w-16 h-16 -ml-8 -mt-8 rounded-full bg-black shadow-[inset_0_2px_10px_rgba(0,0,0,1)] border border-zinc-700 flex items-center justify-center" 
                    style={{ 
                        transform: `rotate(${deg}deg) translateY(-85px)` 
                    }}
                 >
                    {/* Visual details inside chamber */}
                    <div className="w-12 h-12 rounded-full bg-zinc-900 shadow-inner flex items-center justify-center">
                        {/* Visual Bullet only in index 0 to show rotation */}
                        {i === 0 && (
                            <div className="w-10 h-10 rounded-full bg-yellow-600 shadow-[inset_0_2px_5px_rgba(0,0,0,0.5)] border-4 border-yellow-700 relative">
                                <div className="absolute inset-0 m-auto w-4 h-4 bg-zinc-400 rounded-full opacity-50 shadow-sm"></div>
                                <div className="absolute top-1 left-2 w-2 h-2 bg-white opacity-20 rounded-full"></div>
                            </div>
                        )}
                    </div>
                 </div>
             ))}
             
             {/* Center Hub */}
             <div className={`absolute inset-0 m-auto w-24 h-24 bg-gradient-to-br rounded-full border-4 flex items-center justify-center shadow-lg z-10 ${isHighStakes ? 'from-yellow-700 to-yellow-900 border-yellow-600' : 'from-zinc-700 to-zinc-900 border-zinc-600'}`}>
                 <div className="w-16 h-16 bg-black rounded-full opacity-40 shadow-inner"></div>
                 {/* Screws */}
                 <div className="absolute w-2 h-2 bg-zinc-500 rounded-full top-3 shadow-md"></div>
                 <div className="absolute w-2 h-2 bg-zinc-500 rounded-full bottom-3 shadow-md"></div>
                 <div className="absolute w-2 h-2 bg-zinc-500 rounded-full left-3 shadow-md"></div>
                 <div className="absolute w-2 h-2 bg-zinc-500 rounded-full right-3 shadow-md"></div>
             </div>
          </div>
          
          {gameOver && (
              <div className="absolute inset-0 flex items-center justify-center z-30 animate-pop-in pointer-events-none">
                  <div className="text-7xl font-black text-red-600 tracking-tighter drop-shadow-[0_0_25px_rgba(220,38,38,1)] border-4 border-red-600 p-4 rounded-xl bg-black/80 rotate-12">
                      BANG
                  </div>
              </div>
          )}
      </div>

      {/* Info Panel */}
      <div className={`p-6 rounded-xl border text-center mb-8 min-w-[320px] backdrop-blur-sm z-10 shadow-xl ${isHighStakes ? 'bg-zinc-900/50 border-yellow-700' : 'bg-zinc-900/50 border-zinc-700'}`}>
          <div className="text-zinc-400 text-xs uppercase tracking-widest mb-1">Stato</div>
          <div className={`text-xl font-bold ${gameOver ? 'text-red-500' : 'text-white'}`}>{message}</div>
          
          {inGame && (
              <div className="mt-4 flex justify-between items-end border-t border-zinc-700 pt-4">
                  <div className="text-left">
                      <div className="text-xs text-zinc-500">Scommessa</div>
                      <div className="text-xl font-mono">€{bet}</div>
                  </div>
                  <div className="text-right">
                      <div className="text-xs text-green-500">Vincita Attuale</div>
                      <div className="text-2xl font-mono text-green-400 font-bold">€{Math.floor(bet * currentMultiplier)}</div>
                      <div className="text-xs text-zinc-500">{currentMultiplier}x</div>
                  </div>
              </div>
          )}
      </div>

      {/* Controls */}
      <div className="z-10">
        {!inGame ? (
            <div className="flex flex-col items-center gap-4">
                <div className="text-lg font-mono text-zinc-300">Puntata: <span className="text-white font-bold">€{bet}</span></div>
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
                            <Chip key={val} value={val} onClick={() => placeBet(val)} disabled={balance < val} />
                        ))
                    ) : (
                        [10, 50, 100, 500].map(val => (
                            <Chip key={val} value={val} onClick={() => placeBet(val)} disabled={balance < val} />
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
                    <button onClick={clearBet} disabled={bet === 0} className="px-6 py-3 bg-zinc-800 rounded text-zinc-300 font-bold hover:bg-zinc-700 disabled:opacity-50 text-sm uppercase tracking-wide">Pulisci</button>
                    <button onClick={startGame} disabled={bet === 0} className="px-12 py-3 bg-red-700 rounded text-white font-bold hover:bg-red-600 disabled:opacity-50 shadow-[0_0_30px_rgba(185,28,28,0.4)] text-sm uppercase tracking-widest transition-all hover:scale-105">INIZIA</button>
                </div>
            </div>
        ) : (
            <div className="flex gap-6">
                <button 
                    onClick={cashOut} 
                    disabled={spinning}
                    className="px-8 py-4 bg-green-700 rounded-lg text-white font-bold hover:bg-green-600 shadow-lg uppercase tracking-wide disabled:opacity-50"
                >
                    Incassa
                </button>
                <button 
                    onClick={pullTrigger} 
                    disabled={spinning}
                    className="px-8 py-4 bg-red-600 rounded-lg text-white font-bold hover:bg-red-500 shadow-[0_0_30px_rgba(220,38,38,0.5)] uppercase tracking-wide disabled:opacity-50 transition-transform active:scale-95"
                >
                    {spinning ? '...' : 'Premi Grilletto'}
                </button>
            </div>
        )}
      </div>

    </div>
  );
};