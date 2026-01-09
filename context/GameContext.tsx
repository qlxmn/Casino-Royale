import React, { createContext, useContext, useState, useEffect, useRef, ReactNode } from 'react';

interface GameContextType {
  balance: number;
  updateBalance: (amount: number) => void;
  resetBalance: () => void;
  totalPlaytime: number;
  sessionPlaytime: number;
  isBankrupt: boolean;
  recoverFromBankruptcy: () => void;
  checkBankruptcy: () => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export const GameProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [balance, setBalance] = useState<number>(() => {
    const saved = localStorage.getItem('casino_balance');
    return saved ? parseInt(saved, 10) : 500;
  });

  // Ref to track current balance for async callbacks without closure staleness
  const balanceRef = useRef(balance);

  const [totalPlaytime, setTotalPlaytime] = useState<number>(() => {
    const saved = localStorage.getItem('casino_total_playtime');
    return saved ? parseInt(saved, 10) : 0;
  });

  const [sessionPlaytime, setSessionPlaytime] = useState<number>(0);
  const [isBankrupt, setIsBankrupt] = useState<boolean>(false);

  // Timer Effect
  useEffect(() => {
    const interval = setInterval(() => {
      setSessionPlaytime(prev => prev + 1);
      
      setTotalPlaytime(prev => {
        const newVal = prev + 1;
        localStorage.setItem('casino_total_playtime', newVal.toString());
        return newVal;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Sync balance to ref and local storage
  useEffect(() => {
    localStorage.setItem('casino_balance', balance.toString());
    balanceRef.current = balance;
  }, [balance]);

  // Initial Bankruptcy Check on Mount
  useEffect(() => {
    if (balance <= 0) {
      setIsBankrupt(true);
    }
  }, []);

  const updateBalance = (amount: number) => {
    setBalance(prev => prev + amount);
  };

  const resetBalance = () => {
    setBalance(500);
    setIsBankrupt(false);
    // Force save immediately to avoid race conditions if page reloads
    localStorage.setItem('casino_balance', '500');
  };

  const recoverFromBankruptcy = () => {
    setBalance(500);
    setIsBankrupt(false);
  };

  const checkBankruptcy = () => {
    // Check the ref to ensure we have the latest balance even inside async closures
    if (balanceRef.current <= 0) {
      setIsBankrupt(true);
    }
  };

  return (
    <GameContext.Provider value={{ 
      balance, 
      updateBalance, 
      resetBalance, 
      totalPlaytime, 
      sessionPlaytime,
      isBankrupt,
      recoverFromBankruptcy,
      checkBankruptcy
    }}>
      {children}
    </GameContext.Provider>
  );
};

export const useGame = () => {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
};