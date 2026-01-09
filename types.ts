export type Suit = 'hearts' | 'diamonds' | 'clubs' | 'spades';

export interface Card {
  suit: Suit;
  value: string; // '2'-'10', 'J', 'Q', 'K', 'A'
  numericValue: number; // 2-11
}

export type GameMode = 'menu' | 'blackjack' | 'roulette' | 'slots' | 'horserace' | 'poker' | 'russianroulette' | 'dice';

export interface RouletteBet {
  type: 'number' | 'color' | 'parity' | 'half' | 'dozen';
  value: string | number; // 'red', 'black', 17, 'even', etc.
  amount: number;
}