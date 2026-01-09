import React, { useState, useEffect } from 'react';
import { useGame } from '../context/GameContext';
import { Card, Suit } from '../types';
import { CardComponent } from './ui/CardComponent';
import { Chip } from './ui/Chip';
import { HelpCircle, Crown } from 'lucide-react';
import { TutorialModal } from './ui/TutorialModal';

// Utilities
const VALUES = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
const SUITS: Suit[] = ['hearts', 'diamonds', 'clubs', 'spades'];

const createDeck = (): Card[] => {
  const deck: Card[] = [];
  for (const suit of SUITS) {
    for (const value of VALUES) {
      let numericValue = 0;
      if (['J', 'Q', 'K'].includes(value)) numericValue = 10;
      else if (value === 'A') numericValue = 11;
      else numericValue = parseInt(value);
      deck.push({ suit, value, numericValue });
    }
  }
  return deck.sort(() => Math.random() - 0.5);
};

const calculateScore = (hand: Card[]): number => {
  let score = hand.reduce((acc, card) => acc + card.numericValue, 0);
  let aces = hand.filter(card => card.value === 'A').length;
  while (score > 21 && aces > 0) {
    score -= 10;
    aces--;
  }
  return score;
};

// Hand Status Type
type HandStatus = 'playing' | 'stood' | 'busted' | 'blackjack' | 'doubled';

export const Blackjack: React.FC = () => {
  const { balance, updateBalance, checkBankruptcy } = useGame();
  
  const [deck, setDeck] = useState<Card[]>([]);
  
  // State for multiple hands support (Split)
  const [playerHands, setPlayerHands] = useState<Card[][]>([]);
  const [handBets, setHandBets] = useState<number[]>([]);
  const [handStatuses, setHandStatuses] = useState<HandStatus[]>([]);
  const [activeHandIndex, setActiveHandIndex] = useState<number>(0);
  
  const [dealerHand, setDealerHand] = useState<Card[]>([]);
  const [gameState, setGameState] = useState<'betting' | 'playing' | 'dealerTurn' | 'gameOver'>('betting');
  
  const [message, setMessage] = useState('');
  const [currentBetAmount, setCurrentBetAmount] = useState(0); 
  const [showTutorial, setShowTutorial] = useState(false);
  
  // High Stakes Mode
  const [isHighStakes, setIsHighStakes] = useState(false);
  const [customBetInput, setCustomBetInput] = useState('');

  // Initialize deck
  useEffect(() => {
    setDeck(createDeck());
  }, []);

  const toggleHighStakes = () => {
      if (gameState === 'betting' && currentBetAmount === 0) {
          setIsHighStakes(!isHighStakes);
      } else {
          setMessage("Termina la mano prima di cambiare tavolo.");
      }
  };

  const placeBet = (amount: number) => {
    if (balance >= amount) {
      updateBalance(-amount);
      setCurrentBetAmount(prev => prev + amount);
    }
  };

  const handleCustomBet = () => {
      const val = parseInt(customBetInput);
      if (!isNaN(val) && val > 0) {
          if (balance >= val) {
              updateBalance(-val);
              setCurrentBetAmount(prev => prev + val);
              setCustomBetInput('');
          } else {
              setMessage("Fondi insufficienti.");
          }
      }
  };

  const placeAllIn = () => {
      if (balance > 0) {
          const all = balance;
          updateBalance(-all);
          setCurrentBetAmount(prev => prev + all);
      }
  };

  const clearBet = () => {
    updateBalance(currentBetAmount);
    setCurrentBetAmount(0);
  };

  const dealGame = () => {
    if (currentBetAmount === 0) {
      setMessage("Punta per iniziare.");
      return;
    }
    
    // Check Deck
    let currentDeck = [...deck];
    if (currentDeck.length < 20) currentDeck = createDeck();

    const pHand = [currentDeck.pop()!, currentDeck.pop()!];
    const dHand = [currentDeck.pop()!, currentDeck.pop()!];

    setDeck(currentDeck);
    
    // Initial State for Hands
    setPlayerHands([pHand]);
    setHandBets([currentBetAmount]);
    setDealerHand(dHand);
    setActiveHandIndex(0);
    
    // Check Initial Blackjack
    const pScore = calculateScore(pHand);
    if (pScore === 21) {
        setHandStatuses(['blackjack']);
        // Dealer also plays if player has blackjack to check for push
        handleDealerTurn([pHand], [currentBetAmount], ['blackjack'], dHand, currentDeck);
    } else {
        setHandStatuses(['playing']);
        setGameState('playing');
        setMessage('');
    }
  };

  const hit = () => {
    const newDeck = [...deck];
    const card = newDeck.pop()!;
    
    const newHands = [...playerHands];
    newHands[activeHandIndex] = [...newHands[activeHandIndex], card];
    
    setDeck(newDeck);
    setPlayerHands(newHands);

    if (calculateScore(newHands[activeHandIndex]) > 21) {
      updateHandStatus(activeHandIndex, 'busted', newHands);
    }
  };

  const stand = () => {
    updateHandStatus(activeHandIndex, 'stood');
  };

  const doubleDown = () => {
    const bet = handBets[activeHandIndex];
    if (balance < bet) {
      setMessage("Fondi insufficienti per raddoppiare!");
      setTimeout(() => setMessage(''), 2000);
      return;
    }

    updateBalance(-bet);
    
    const newBets = [...handBets];
    newBets[activeHandIndex] += bet;
    setHandBets(newBets);

    // Hit one card then stand
    const newDeck = [...deck];
    const card = newDeck.pop()!;
    const newHands = [...playerHands];
    newHands[activeHandIndex] = [...newHands[activeHandIndex], card];
    
    setDeck(newDeck);
    setPlayerHands(newHands);

    if (calculateScore(newHands[activeHandIndex]) > 21) {
      updateHandStatus(activeHandIndex, 'busted', newHands); // Auto next
    } else {
      updateHandStatus(activeHandIndex, 'doubled', newHands); // Auto next
    }
  };

  const split = () => {
    const handToSplit = playerHands[activeHandIndex];
    const bet = handBets[activeHandIndex];

    if (balance < bet) {
        setMessage("Fondi insufficienti per dividere!");
        setTimeout(() => setMessage(''), 2000);
        return;
    }

    updateBalance(-bet);

    // Create two new hands
    const hand1 = [handToSplit[0]];
    const hand2 = [handToSplit[1]];

    // Draw cards for split hands immediately (standard casino rule varies, simpler here)
    const newDeck = [...deck];
    hand1.push(newDeck.pop()!);
    hand2.push(newDeck.pop()!);
    setDeck(newDeck);

    // Update Arrays
    const newHands = [...playerHands];
    newHands.splice(activeHandIndex, 1, hand1, hand2);

    const newBets = [...handBets];
    newBets.splice(activeHandIndex, 1, bet, bet);

    const newStatuses = [...handStatuses];
    newStatuses.splice(activeHandIndex, 1, 'playing', 'playing');

    setPlayerHands(newHands);
    setHandBets(newBets);
    setHandStatuses(newStatuses);
    // Active index stays same (points to hand1), hand2 is next
  };

  // Helper to move to next hand or dealer
  const updateHandStatus = (index: number, status: HandStatus, currentHands = playerHands) => {
    const newStatuses = [...handStatuses];
    newStatuses[index] = status;
    setHandStatuses(newStatuses);

    // Determine next step
    if (index < playerHands.length - 1) {
        setActiveHandIndex(index + 1);
    } else {
        // All hands done, dealer turn
        handleDealerTurn(currentHands, handBets, newStatuses, dealerHand, deck);
    }
  };

  const handleDealerTurn = (pHands: Card[][], pBets: number[], pStatuses: HandStatus[], dHand: Card[], currentDeck: Card[]) => {
    setGameState('dealerTurn');
    
    // If all players busted, dealer doesn't need to draw
    const allBusted = pStatuses.every(s => s === 'busted');
    
    let currentDealerHand = [...dHand];
    let dDeck = [...currentDeck];
    let dealerScore = calculateScore(currentDealerHand);

    if (!allBusted) {
        while (dealerScore < 17) {
            const card = dDeck.pop()!;
            currentDealerHand.push(card);
            dealerScore = calculateScore(currentDealerHand);
        }
    }

    setDealerHand(currentDealerHand);
    setDeck(dDeck);
    
    determineWinners(pHands, pBets, pStatuses, dealerScore);
  };

  const determineWinners = (pHands: Card[][], pBets: number[], pStatuses: HandStatus[], dScore: number) => {
    setGameState('gameOver');
    let totalWin = 0;
    let winMessage = '';

    pHands.forEach((hand, i) => {
        const pScore = calculateScore(hand);
        const bet = pBets[i];
        const status = pStatuses[i];

        if (status === 'busted') {
            // Lost already
        } else if (dScore > 21) {
            // Dealer busts, player wins
            totalWin += bet * 2;
            if (status === 'blackjack') totalWin += bet * 0.5; // Bonus for BJ
        } else if (status === 'blackjack' && calculateScore(dealerHand) !== 21) {
            totalWin += bet * 2.5; // 3:2 payout
        } else if (pScore > dScore) {
            totalWin += bet * 2;
        } else if (pScore === dScore) {
            totalWin += bet; // Push
        }
    });

    if (totalWin > 0) {
        updateBalance(totalWin);
        setMessage(`Hai vinto €${totalWin}`);
    } else {
        setMessage('Il banco vince.');
        checkBankruptcy();
    }
    
    setCurrentBetAmount(0);
  };

  const canSplit = gameState === 'playing' && 
                   playerHands[activeHandIndex]?.length === 2 && 
                   playerHands[activeHandIndex][0].value === playerHands[activeHandIndex][1].value;
                   
  const canDouble = gameState === 'playing' && playerHands[activeHandIndex]?.length === 2;

  const rules = [
      "Lo scopo è battere il banco ottenendo un punteggio più alto possibile senza superare 21.",
      "Le figure valgono 10, l'Asso vale 1 o 11.",
      "Il banco deve chiamare carta fino a 16 e stare a 17.",
      "Blackjack paga 3:2.",
      "Puoi raddoppiare con due carte qualsiasi.",
      "Puoi dividere (Split) se hai due carte uguali."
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

      <TutorialModal isOpen={showTutorial} onClose={() => setShowTutorial(false)} title="Regole Blackjack" rules={rules} />

      {/* Dealer Area */}
      <div className="flex flex-col items-center mt-12">
        <h2 className={`text-sm uppercase tracking-widest font-bold mb-4 ${isHighStakes ? 'text-yellow-500/50' : 'text-purple-300/50'}`}>Banco {gameState === 'gameOver' && `(${calculateScore(dealerHand)})`}</h2>
        <div className="flex gap-4 h-32">
          {dealerHand.map((card, index) => (
            <div key={index} className={`${index > 0 ? '-ml-12' : ''} shadow-2xl`}>
                <CardComponent 
                    card={card} 
                    hidden={gameState === 'playing' && index === 1} 
                />
            </div>
          ))}
          {dealerHand.length === 0 && <div className={`w-24 h-36 border border-dashed rounded-lg opacity-30 ${isHighStakes ? 'border-yellow-500/30' : 'border-purple-500/30'}`}></div>}
        </div>
      </div>

      {/* Message Area */}
      <div className="h-12 flex items-center justify-center pointer-events-none z-10">
        {message && (
          <div className={`px-8 py-3 rounded-xl border shadow-lg animate-pop-in bg-black/90 ${isHighStakes ? 'border-yellow-500 shadow-yellow-500/20' : 'border-purple-500 shadow-purple-500/40'}`}>
            <span className="text-xl font-bold text-white tracking-wide">{message}</span>
          </div>
        )}
      </div>

      {/* Player Area */}
      <div className="flex justify-center gap-8 md:gap-16 items-end mb-32 w-full overflow-x-auto px-4">
        {playerHands.length > 0 ? playerHands.map((hand, idx) => (
            <div key={idx} className={`flex flex-col items-center transition-opacity duration-300 ${gameState === 'playing' && idx !== activeHandIndex ? 'opacity-50 scale-90' : 'scale-100'}`}>
                <div className="flex gap-4 h-32 mb-4 relative">
                    {hand.map((card, cardIdx) => (
                        <div key={cardIdx} className={`${cardIdx > 0 ? '-ml-12' : ''} transition-transform duration-300`}>
                           <CardComponent card={card} />
                        </div>
                    ))}
                    {handStatuses[idx] === 'busted' && <div className="absolute inset-0 flex items-center justify-center bg-black/60 rounded-lg text-red-500 font-bold uppercase rotate-12 border-2 border-red-500">Busted</div>}
                    {handStatuses[idx] === 'blackjack' && <div className="absolute inset-0 flex items-center justify-center bg-black/60 rounded-lg text-yellow-400 font-bold uppercase -rotate-12 border-2 border-yellow-400">Blackjack</div>}
                </div>
                <div className={`flex flex-col items-center bg-black/40 px-4 py-1 rounded-full border ${isHighStakes ? 'border-yellow-500/30' : 'border-purple-500/20'}`}>
                    <span className={`text-xs uppercase ${isHighStakes ? 'text-yellow-600' : 'text-purple-300'}`}>Mano {idx + 1}</span>
                    <span className="font-bold text-white text-lg">{calculateScore(hand)}</span>
                    <span className="text-xs text-yellow-500">Bet: €{handBets[idx]}</span>
                </div>
                {idx === activeHandIndex && gameState === 'playing' && (
                    <div className={`w-2 h-2 rounded-full mt-2 animate-ping ${isHighStakes ? 'bg-yellow-500' : 'bg-purple-500'}`}></div>
                )}
            </div>
        )) : (
            <div className="flex flex-col items-center opacity-30">
                 <div className={`w-24 h-36 border-2 border-dashed rounded-lg mb-4 ${isHighStakes ? 'border-yellow-400' : 'border-purple-400'}`}></div>
                 <span className={`${isHighStakes ? 'text-yellow-300' : 'text-purple-300'} uppercase tracking-widest text-xs`}>Punta per iniziare</span>
            </div>
        )}
      </div>

      {/* Controls */}
      <div className={`w-full max-w-4xl bg-black p-6 border-t fixed bottom-0 z-20 shadow-[0_-10px_40px_rgba(0,0,0,0.8)] ${isHighStakes ? 'border-yellow-900' : 'border-purple-900'}`}>
        
        {gameState === 'betting' || gameState === 'gameOver' ? (
          <div className="flex flex-col items-center gap-4">
             <div className={`text-lg font-mono ${isHighStakes ? 'text-yellow-200' : 'text-purple-200'}`}>Puntata: <span className="text-white font-bold">€{currentBetAmount}</span></div>
             
             <div className="flex gap-4 flex-wrap justify-center items-center">
                <button 
                    onClick={placeAllIn} 
                    disabled={balance <= 0}
                    className="w-12 h-12 rounded-full border-4 border-yellow-500 bg-yellow-600/20 text-yellow-500 font-bold text-[10px] uppercase flex items-center justify-center hover:bg-yellow-600 hover:text-black transition-all shadow-[0_0_15px_rgba(234,179,8,0.3)]"
                >
                    ALL IN
                </button>
                
                {/* Dynamic Chips based on Mode */}
                {isHighStakes ? (
                    <>
                        {[100, 500, 1000, 5000, 10000].map(val => (
                            <Chip key={val} value={val} onClick={() => placeBet(val)} disabled={balance < val} />
                        ))}
                    </>
                ) : (
                    <>
                        {[5, 10, 25, 50, 100].map(val => (
                            <Chip key={val} value={val} onClick={() => placeBet(val)} disabled={balance < val} />
                        ))}
                    </>
                )}

                {/* Custom Input for High Stakes */}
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
                 <button onClick={clearBet} disabled={currentBetAmount === 0} className="px-6 py-3 bg-zinc-800 rounded text-zinc-300 font-bold hover:bg-zinc-700 disabled:opacity-50 text-sm uppercase tracking-wide">Pulisci</button>
                 <button 
                    onClick={dealGame} 
                    disabled={currentBetAmount === 0} 
                    className={`px-10 py-3 rounded text-white font-bold disabled:opacity-50 shadow-lg text-sm uppercase tracking-wide transition-all hover:scale-105 ${isHighStakes ? 'bg-yellow-600 hover:bg-yellow-500 shadow-yellow-500/30' : 'bg-purple-600 hover:bg-purple-500 shadow-purple-500/30'}`}
                >
                    GIOCA
                 </button>
             </div>
          </div>
        ) : (
          <div className="flex justify-center gap-4 flex-wrap">
             <button onClick={stand} className="px-8 py-3 bg-red-600 rounded-lg font-bold text-white shadow-lg hover:bg-red-500 uppercase tracking-wider text-sm transition-transform hover:scale-105">STAI</button>
             <button onClick={hit} className="px-8 py-3 bg-emerald-600 rounded-lg font-bold text-white shadow-lg hover:bg-emerald-500 uppercase tracking-wider text-sm transition-transform hover:scale-105">CARTA</button>
             
             {canDouble && (
                 <button onClick={doubleDown} className="px-6 py-3 bg-blue-600 rounded-lg font-bold text-white shadow-lg hover:bg-blue-500 uppercase tracking-wider text-sm transition-transform hover:scale-105">
                     Raddoppia
                 </button>
             )}
             
             {canSplit && (
                 <button onClick={split} className="px-6 py-3 bg-yellow-600 rounded-lg font-bold text-white shadow-lg hover:bg-yellow-500 uppercase tracking-wider text-sm transition-transform hover:scale-105">
                     Dividi
                 </button>
             )}
          </div>
        )}
      </div>
    </div>
  );
};