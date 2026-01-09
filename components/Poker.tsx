import React, { useState, useEffect } from 'react';
import { useGame } from '../context/GameContext';
import { Card, Suit } from '../types';
import { CardComponent } from './ui/CardComponent';
import { Chip } from './ui/Chip';
import { HelpCircle, Crown } from 'lucide-react';
import { TutorialModal } from './ui/TutorialModal';

const VALUES = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
const SUITS: Suit[] = ['hearts', 'diamonds', 'clubs', 'spades'];

const createDeck = (): Card[] => {
  const deck: Card[] = [];
  for (const suit of SUITS) {
    for (const value of VALUES) {
      let numericValue = 0;
      if (['J', 'Q', 'K'].includes(value)) numericValue = 10;
      else if (value === 'A') numericValue = 14; 
      else numericValue = parseInt(value);
      deck.push({ suit, value, numericValue });
    }
  }
  return deck.sort(() => Math.random() - 0.5);
};

// Hand Evaluation Helpers
const getHandRank = (cards: Card[]) => {
    // Sort by value descending
    const sorted = [...cards].sort((a, b) => b.numericValue - a.numericValue);
    const ranks = sorted.map(c => c.numericValue);
    const suits = sorted.map(c => c.suit);

    // Check Flush
    const suitCounts: Record<string, number> = {};
    suits.forEach(s => suitCounts[s] = (suitCounts[s] || 0) + 1);
    const flushSuit = Object.keys(suitCounts).find(s => suitCounts[s] >= 5);
    const flushCards = flushSuit ? sorted.filter(c => c.suit === flushSuit) : [];

    // Check Straight (handle unique values)
    const uniqueRanks = Array.from(new Set(ranks));
    let straightHigh = 0;
    for (let i = 0; i <= uniqueRanks.length - 5; i++) {
        if (uniqueRanks[i] - uniqueRanks[i+4] === 4) {
            straightHigh = uniqueRanks[i];
            break;
        }
    }
    // Ace Low Straight (5,4,3,2,A)
    if (!straightHigh && uniqueRanks.includes(14) && uniqueRanks.includes(2) && uniqueRanks.includes(3) && uniqueRanks.includes(4) && uniqueRanks.includes(5)) {
        straightHigh = 5;
    }

    // Check Groups
    const rankCounts: Record<number, number> = {};
    ranks.forEach(r => rankCounts[r] = (rankCounts[r] || 0) + 1);
    const counts = Object.values(rankCounts);
    const maxCount = Math.max(...counts);
    
    // Evaluate
    let score = 0;
    let name = "Carta Alta";

    if (flushSuit && straightHigh && flushCards[0].numericValue === straightHigh) {
        // Simple check for Straight Flush (simplified logic)
        score = 900; name = "Scala Reale / Colore";
        if (straightHigh === 14) name = "ROYAL FLUSH";
    } else if (maxCount === 4) {
        score = 800; name = "Poker";
    } else if (counts.includes(3) && counts.includes(2)) {
        score = 700; name = "Full House";
    } else if (flushSuit) {
        score = 600; name = "Colore";
    } else if (straightHigh) {
        score = 500; name = "Scala";
    } else if (maxCount === 3) {
        score = 400; name = "Tris";
    } else if (counts.filter(c => c === 2).length >= 2) {
        score = 300; name = "Doppia Coppia";
    } else if (maxCount === 2) {
        score = 200; name = "Coppia";
    } else {
        score = 100 + ranks[0]; // High card tie breaker base
    }

    // Add high card value to score for tie breaking same ranks
    score += ranks[0] * 0.01;

    return { score, name };
};

export const Poker: React.FC = () => {
  const { balance, updateBalance, checkBankruptcy } = useGame();
  
  const [deck, setDeck] = useState<Card[]>([]);
  const [playerHand, setPlayerHand] = useState<Card[]>([]);
  const [dealerHand, setDealerHand] = useState<Card[]>([]);
  const [communityCards, setCommunityCards] = useState<Card[]>([]);
  
  const [anteBet, setAnteBet] = useState(0);
  const [gameState, setGameState] = useState<'betting' | 'action' | 'showdown'>('betting');
  const [message, setMessage] = useState('');
  const [showTutorial, setShowTutorial] = useState(false);

  // High Stakes
  const [isHighStakes, setIsHighStakes] = useState(false);
  const [customBetInput, setCustomBetInput] = useState('');

  useEffect(() => {
    setDeck(createDeck());
  }, []);

  const toggleHighStakes = () => {
      if (gameState === 'betting' && anteBet === 0) {
          setIsHighStakes(!isHighStakes);
      } else {
          setMessage("Finisci la mano corrente.");
      }
  };

  const placeBet = (amount: number) => {
    if (balance >= amount) {
      updateBalance(-amount);
      setAnteBet(prev => prev + amount);
    }
  };

  const handleCustomBet = () => {
    const val = parseInt(customBetInput);
    if (!isNaN(val) && val > 0) {
        if (balance >= val) {
            updateBalance(-val);
            setAnteBet(prev => prev + val);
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
      setAnteBet(prev => prev + all);
    }
  };

  const clearBet = () => {
    updateBalance(anteBet);
    setAnteBet(0);
  };

  const dealGame = () => {
      if (anteBet === 0) {
          setMessage("Punta l'Ante per iniziare.");
          return;
      }

      let currentDeck = [...deck];
      if (currentDeck.length < 15) currentDeck = createDeck();

      const pHand = [currentDeck.pop()!, currentDeck.pop()!];
      const dHand = [currentDeck.pop()!, currentDeck.pop()!];
      const flop = [currentDeck.pop()!, currentDeck.pop()!, currentDeck.pop()!];

      setDeck(currentDeck);
      setPlayerHand(pHand);
      setDealerHand(dHand);
      setCommunityCards(flop);
      setGameState('action');
      setMessage("Call (2x Ante) o Fold?");
  };

  const fold = () => {
      setMessage("Hai passato. Hai perso l'Ante.");
      setGameState('betting');
      setAnteBet(0);
      setPlayerHand([]);
      setDealerHand([]);
      setCommunityCards([]);
      checkBankruptcy();
  };

  const call = () => {
      const callAmount = anteBet * 2;
      if (balance < callAmount) {
          setMessage("Fondi insufficienti per il Call (2x Ante)!");
          // Edge case: Force All-in logic or Fold? Let's allow All-in for remaining balance in a real app, 
          // but here we enforce rules.
          return;
      }

      updateBalance(-callAmount);
      
      // Deal Turn and River
      let currentDeck = [...deck];
      const turn = currentDeck.pop()!;
      const river = currentDeck.pop()!;
      
      const finalCommunity = [...communityCards, turn, river];
      setCommunityCards(finalCommunity);
      setDeck(currentDeck);

      evaluateWinner(playerHand, dealerHand, finalCommunity, callAmount);
      setGameState('showdown');
  };

  const evaluateWinner = (pHand: Card[], dHand: Card[], comm: Card[], callBet: number) => {
      const pBest = getHandRank([...pHand, ...comm]);
      const dBest = getHandRank([...dHand, ...comm]);
      
      let totalWin = 0;
      let msg = "";

      // Dealer Qualifies with Pair of 4s or better (Simulated logic: Score > 203 roughly)
      // Standard Casino Hold'em: Dealer qualifies with Pair of 4s or better.
      // My simple ranker: Pair score starts at 200. Pair of 2s = 202. Pair of 4s = 204.
      // Let's simplified: Dealer always qualifies for now to keep game fast, or check score.
      const dealerQualifies = dBest.score >= 204; 

      if (pBest.score > dBest.score) {
          // Player Wins
          // Ante pays according to table (simplified 1:1 here for common hands, bonus for high hands usually)
          // Call pays 1:1
          const antePayout = anteBet * (pBest.score >= 500 ? 2 : 1); // Bonus multiplier for flush or better on Ante
          totalWin = (anteBet + antePayout) + (callBet * 2); 
          msg = `Vinto! Tu: ${pBest.name} vs Banco: ${dBest.name}`;
      } else if (pBest.score < dBest.score) {
          // Dealer Wins
          msg = `Perso. Tu: ${pBest.name} vs Banco: ${dBest.name}`;
      } else {
          // Push
          totalWin = anteBet + callBet;
          msg = "Pareggio (Push).";
      }

      if (totalWin > 0) {
          updateBalance(totalWin);
          setMessage(`${msg} (+€${totalWin})`);
      } else {
          setMessage(msg);
          checkBankruptcy();
      }

      setTimeout(() => {
          // Cleanup handled by user clicking Deal again, but we reset bet internal state ready for next
          setAnteBet(0);
      }, 5000);
  };

  const rules = [
    "Casino Hold'em: Giochi contro il Banco.",
    "1. Piazza una puntata 'Ante'.",
    "2. Ricevi 2 carte, il Banco 2 (coperte), e 3 carte comuni (Flop).",
    "3. Scegli se passare (Fold) perdendo l'Ante, o vedere (Call) puntando 2x l'Ante.",
    "4. Se vedi, vengono girate altre 2 carte comuni.",
    "5. Vince la migliore mano di 5 carte su 7.",
    "--- Punteggi ---",
    "Scala Reale (Royal Flush): A, K, Q, J, 10 dello stesso seme.",
    "Scala Colore: 5 carte consecutive dello stesso seme.",
    "Poker (Four of a Kind): 4 carte dello stesso valore.",
    "Full House: Tris + Coppia.",
    "Colore (Flush): 5 carte dello stesso seme.",
    "Scala (Straight): 5 carte consecutive.",
    "Tris: 3 carte uguali.",
    "Doppia Coppia: Due coppie distinte.",
    "Coppia: 2 carte uguali.",
    "Carta Alta: Nessuna combinazione."
  ];

  return (
    <div className={`flex flex-col items-center justify-between min-h-[calc(100vh-80px)] p-4 text-white relative overflow-hidden transition-colors duration-1000 ${isHighStakes ? 'bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-yellow-900/20 via-black to-black' : 'felt-table'}`}>
      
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

      <TutorialModal isOpen={showTutorial} onClose={() => setShowTutorial(false)} title="Regole Casino Hold'em" rules={rules} />

      {/* Dealer Area */}
      <div className="flex flex-col items-center mt-8">
        <h2 className={`text-sm uppercase tracking-widest font-bold mb-2 ${isHighStakes ? 'text-yellow-500/50' : 'text-blue-300/50'}`}>Banco</h2>
        <div className="flex gap-4">
            {gameState === 'betting' ? (
                <div className="flex gap-4 opacity-30">
                     <div className="w-24 h-36 border-2 border-dashed border-gray-500 rounded-lg"></div>
                     <div className="w-24 h-36 border-2 border-dashed border-gray-500 rounded-lg"></div>
                </div>
            ) : (
                <>
                  <CardComponent card={dealerHand[0]} hidden={gameState === 'action'} />
                  <CardComponent card={dealerHand[1]} hidden={gameState === 'action'} />
                </>
            )}
        </div>
      </div>

      {/* Community Cards */}
      <div className="flex flex-col items-center justify-center my-4">
         <div className="flex gap-2 md:gap-4">
             {communityCards.length > 0 ? communityCards.map((card, idx) => (
                 <div key={idx} className="animate-pop-in" style={{ animationDelay: `${idx * 100}ms` }}>
                     <CardComponent card={card} />
                 </div>
             )) : (
                 [1,2,3,4,5].map(i => <div key={i} className="w-24 h-36 border-2 border-dashed border-white/10 rounded-lg"></div>)
             )}
         </div>
         <div className="mt-4 h-8 text-center">
            {message && (
                <span className={`px-6 py-2 rounded-full font-bold shadow-lg border animate-pop-in ${isHighStakes ? 'bg-yellow-900/80 border-yellow-500' : 'bg-blue-900/80 border-blue-500'}`}>
                    {message}
                </span>
            )}
         </div>
      </div>

      {/* Player Area */}
      <div className="flex flex-col items-center mb-32">
        <h2 className={`text-sm uppercase tracking-widest font-bold mb-2 ${isHighStakes ? 'text-yellow-500' : 'text-blue-400'}`}>Tu</h2>
        <div className="flex gap-4">
             {playerHand.length > 0 ? (
                 <>
                    <CardComponent card={playerHand[0]} />
                    <CardComponent card={playerHand[1]} />
                 </>
             ) : (
                <div className="flex gap-4 opacity-30">
                     <div className="w-24 h-36 border-2 border-dashed border-gray-500 rounded-lg"></div>
                     <div className="w-24 h-36 border-2 border-dashed border-gray-500 rounded-lg"></div>
                </div>
             )}
        </div>
        {gameState === 'action' && (
            <div className="mt-2 text-xs font-mono text-zinc-400">Mano Attuale: {getHandRank([...playerHand, ...communityCards]).name}</div>
        )}
      </div>

      {/* Controls */}
      <div className={`w-full max-w-3xl bg-black p-6 border-t fixed bottom-0 z-20 shadow-[0_-10px_40px_rgba(0,0,0,0.8)] ${isHighStakes ? 'border-yellow-900' : 'border-blue-900'}`}>
        
        {gameState === 'betting' || gameState === 'showdown' ? (
          <div className="flex flex-col items-center gap-4">
             <div className={`text-lg font-mono ${isHighStakes ? 'text-yellow-200' : 'text-blue-200'}`}>Ante: <span className="text-white font-bold">€{anteBet}</span></div>
             
             {gameState === 'betting' && (
             <div className="flex gap-4 flex-wrap justify-center items-center">
                <button 
                    onClick={handleAllIn} 
                    disabled={balance <= 0}
                    className="w-12 h-12 rounded-full border-4 border-yellow-500 bg-yellow-600/20 text-yellow-500 font-bold text-[10px] uppercase flex items-center justify-center hover:bg-yellow-600 hover:text-black transition-all shadow-[0_0_15px_rgba(234,179,8,0.3)]"
                >
                    ALL IN
                </button>
                {isHighStakes ? (
                     [100, 500, 1000, 5000].map(val => (
                        <Chip key={val} value={val} onClick={() => placeBet(val)} disabled={balance < val} />
                    ))
                ) : (
                    [5, 10, 25, 50, 100].map(val => (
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
             )}

             <div className="flex gap-4 mt-2">
                 {gameState === 'betting' ? (
                     <>
                        <button onClick={clearBet} disabled={anteBet === 0} className="px-6 py-3 bg-zinc-800 rounded text-zinc-300 font-bold hover:bg-zinc-700 disabled:opacity-50 text-sm uppercase tracking-wide">Pulisci</button>
                        <button 
                            onClick={dealGame} 
                            disabled={anteBet === 0} 
                            className={`px-10 py-3 rounded text-white font-bold disabled:opacity-50 shadow-lg text-sm uppercase tracking-wide transition-all hover:scale-105 ${isHighStakes ? 'bg-yellow-600 hover:bg-yellow-500 shadow-yellow-500/30' : 'bg-blue-600 hover:bg-blue-500 shadow-blue-500/30'}`}
                        >
                            DEAL
                        </button>
                     </>
                 ) : (
                    <button 
                        onClick={() => {
                            setGameState('betting');
                            setAnteBet(0);
                            setPlayerHand([]);
                            setDealerHand([]);
                            setCommunityCards([]);
                        }}
                        className={`px-10 py-3 rounded text-white font-bold shadow-lg text-sm uppercase tracking-wide transition-all hover:scale-105 ${isHighStakes ? 'bg-yellow-600 hover:bg-yellow-500' : 'bg-blue-600 hover:bg-blue-500'}`}
                    >
                        NUOVA MANO
                    </button>
                 )}
             </div>
          </div>
        ) : (
            <div className="flex justify-center gap-6">
                <button 
                    onClick={fold} 
                    className="px-8 py-4 bg-red-600 rounded-lg font-bold text-white shadow-lg hover:bg-red-500 uppercase tracking-widest transition-transform hover:scale-105"
                >
                    FOLD
                </button>
                <div className="flex flex-col items-center">
                    <button 
                        onClick={call} 
                        className="px-12 py-4 bg-green-600 rounded-lg font-bold text-white shadow-[0_0_30px_rgba(34,197,94,0.4)] hover:bg-green-500 uppercase tracking-widest text-xl transition-transform hover:scale-105"
                    >
                        CALL
                    </button>
                    <span className="text-xs text-zinc-400 mt-2">Punta 2x Ante (€{anteBet * 2})</span>
                </div>
            </div>
        )}
      </div>
    </div>
  );
};