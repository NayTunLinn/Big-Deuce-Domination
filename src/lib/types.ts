export type Suit = 'Spades' | 'Hearts' | 'Clubs' | 'Diamonds';
export type Rank = '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K' | 'A' | '2';

export interface Card {
  suit: Suit;
  rank: Rank;
  id: string; // e.g., '2S', '10H'
}

export interface Player {
  id: string;
  name: string;
  avatarUrl: string;
  cardCount: number;
  isAi: boolean;
  isCurrentUser?: boolean;
}

export interface Game {
  id: string;
  name: string;
  players: Player[];
  playerCount: number;
  maxPlayers: number;
  status: 'waiting' | 'in-progress' | 'finished';
}

export interface Message {
  id: string;
  name: string;
  text: string;
  isAIMessage?: boolean;
}

export type HandType = 'single' | 'pair' | 'triple' | 'straight' | 'flush' | 'fullHouse' | 'fourOfAKind' | 'straightFlush';

export interface HandValue {
    type: HandType;
    value: number; // A numeric value for comparison
    cards: Card[];
}
