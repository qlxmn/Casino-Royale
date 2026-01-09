import React from 'react';
import { Card, Suit } from '../../types';
import { Heart, Diamond, Club, Spade } from 'lucide-react';

interface CardProps {
  card: Card;
  hidden?: boolean;
}

export const CardComponent: React.FC<CardProps> = ({ card, hidden }) => {
  if (hidden) {
    return (
      <div className="w-24 h-36 bg-blue-900 rounded-lg border-2 border-white shadow-lg flex items-center justify-center bg-opacity-90 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]">
        <div className="w-20 h-32 border border-blue-400 rounded opacity-50"></div>
      </div>
    );
  }

  const isRed = card.suit === 'hearts' || card.suit === 'diamonds';

  const renderSuitIcon = (suit: Suit, size: number) => {
    switch (suit) {
      case 'hearts': return <Heart size={size} className="text-red-600 fill-current" />;
      case 'diamonds': return <Diamond size={size} className="text-red-600 fill-current" />;
      case 'clubs': return <Club size={size} className="text-black fill-current" />;
      case 'spades': return <Spade size={size} className="text-black fill-current" />;
    }
  };

  return (
    <div className="w-24 h-36 bg-white rounded-lg shadow-xl flex flex-col justify-between p-2 transform hover:-translate-y-2 transition-transform duration-200 select-none relative">
      <div className="flex flex-col items-center">
        <span className={`text-xl font-bold ${isRed ? 'text-red-600' : 'text-black'}`}>
          {card.value}
        </span>
        {renderSuitIcon(card.suit, 16)}
      </div>
      
      <div className="absolute inset-0 flex items-center justify-center opacity-20">
         {renderSuitIcon(card.suit, 48)}
      </div>

      <div className="flex flex-col items-center rotate-180">
        <span className={`text-xl font-bold ${isRed ? 'text-red-600' : 'text-black'}`}>
          {card.value}
        </span>
        {renderSuitIcon(card.suit, 16)}
      </div>
    </div>
  );
};