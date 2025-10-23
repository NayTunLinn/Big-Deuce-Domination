import { PlaceHolderImages } from './placeholder-images';
import type { Card, Game, Player, Rank, Suit } from './types';

const suits: Suit[] = ['Diamonds', 'Clubs', 'Hearts', 'Spades'];
const ranks: Rank[] = ['3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A', '2'];

const rankOrder: Record<Rank, number> = {
  '3': 0, '4': 1, '5': 2, '6': 3, '7': 4, '8': 5, '9': 6, '10': 7,
  'J': 8, 'Q': 9, 'K': 10, 'A': 11, '2': 12,
};
const suitOrder: Record<Suit, number> = { 'Diamonds': 0, 'Clubs': 1, 'Hearts': 2, 'Spades': 3 };

export const fullDeck: Card[] = suits.flatMap(suit =>
  ranks.map(rank => ({ suit, rank, id: `${suit.charAt(0)}${rank}` }))
);

export function sortCards(cards: Card[]): Card[] {
  return [...cards].sort((a, b) => {
    const rankDiff = rankOrder[a.rank] - rankOrder[b.rank];
    if (rankDiff !== 0) return rankDiff;
    return suitOrder[a.suit] - suitOrder[b.suit];
  });
}

export function dealCards(numPlayers: number): Card[][] {
  const shuffled = [...fullDeck].sort(() => Math.random() - 0.5);
  const hands: Card[][] = Array.from({ length: numPlayers }, () => []);
  shuffled.forEach((card, index) => {
    hands[index % numPlayers].push(card);
  });
  return hands.map(sortCards);
}

const playerAvatars = PlaceHolderImages.filter(img => img.id.startsWith('avatar'));

export const mockPlayers: Player[] = [
  { id: 'p1', name: 'PlayerOne', avatarUrl: playerAvatars[0]?.imageUrl || '', cardCount: 13, isAi: false, isCurrentUser: true },
  { id: 'p2', name: 'AI_Bot_1', avatarUrl: playerAvatars[1]?.imageUrl || '', cardCount: 13, isAi: true },
  { id: 'p3', name: 'AI_Bot_2', avatarUrl: playerAvatars[2]?.imageUrl || '', cardCount: 13, isAi: true },
  { id: 'p4', name: 'AI_Bot_3', avatarUrl: playerAvatars[3]?.imageUrl || '', cardCount: 13, isAi: true },
];

export const mockGames: Game[] = [
  { id: 'g1', name: 'Classic Showdown', players: mockPlayers.slice(0, 2), playerCount: 2, maxPlayers: 4, status: 'waiting' },
  { id: 'g2', name: 'High Rollers Table', players: mockPlayers, playerCount: 4, maxPlayers: 4, status: 'in-progress' },
  { id: 'g3', name: 'Beginners Luck', players: mockPlayers.slice(0, 3), playerCount: 3, maxPlayers: 4, status: 'waiting' },
];

export const mockHistory = [
  { id: 1, date: '2024-05-20', winner: 'PlayerOne', players: 'PlayerOne, AI_Bot_1, AI_Bot_2, AI_Bot_3', duration: '15:32' },
  { id: 2, date: '2024-05-19', winner: 'AI_Bot_2', players: 'PlayerOne, AI_Bot_1, AI_Bot_2, AI_Bot_3', duration: '12:05' },
  { id: 3, date: '2024-05-19', winner: 'AI_Bot_1', players: 'PlayerOne, AI_Bot_1, AI_Bot_2', duration: '18:45' },
  { id: 4, date: '2024-05-18', winner: 'PlayerOne', players: 'PlayerOne, AI_Bot_1', duration: '09:12' },
];
