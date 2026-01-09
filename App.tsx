import React, { useState } from 'react';
import { GameProvider, useGame } from './context/GameContext';
import { Navbar } from './components/Navbar';
import { MainMenu } from './components/MainMenu';
import { Blackjack } from './components/Blackjack';
import { Roulette } from './components/Roulette';
import { Slots } from './components/Slots';
import { HorseRace } from './components/HorseRace';
import { Poker } from './components/Poker';
import { RussianRoulette } from './components/RussianRoulette';
import { Dice } from './components/Dice';
import { BankruptcyOverlay } from './components/ui/BankruptcyOverlay';
import { GameMode } from './types';

const AppContent: React.FC = () => {
  const [mode, setMode] = useState<GameMode>('menu');
  const { isBankrupt } = useGame();

  return (
    <div className="min-h-screen bg-[#121212] text-slate-200 font-sans selection:bg-purple-500 selection:text-white">
      {isBankrupt && <BankruptcyOverlay />}
      
      <Navbar mode={mode} setMode={setMode} />
      
      <main className="container mx-auto">
        {mode === 'menu' && <MainMenu setMode={setMode} />}
        {mode === 'blackjack' && <Blackjack />}
        {mode === 'roulette' && <Roulette />}
        {mode === 'slots' && <Slots />}
        {mode === 'horserace' && <HorseRace />}
        {mode === 'poker' && <Poker />}
        {mode === 'russianroulette' && <RussianRoulette />}
        {mode === 'dice' && <Dice />}
      </main>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <GameProvider>
      <AppContent />
    </GameProvider>
  );
};

export default App;