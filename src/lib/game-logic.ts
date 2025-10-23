import { PlaceHolderImages } from './placeholder-images';
import type { Card, Game, Player, Rank, Suit, HandType, HandValue } from './types';

const suits: Suit[] = ['Diamonds', 'Clubs', 'Hearts', 'Spades'];
const ranks: Rank[] = ['3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A', '2'];

const rankOrder: Record<Rank, number> = {
  '3': 0, '4': 1, '5': 2, '6': 3, '7': 4, '8': 5, '9': 6, '10': 7,
  'J': 8, 'Q': 9, 'K': 10, 'A': 11, '2': 12,
};
const suitOrder: Record<Suit, number> = { 'Diamonds': 0, 'Clubs': 1, 'Hearts': 2, 'Spades': 3 };

export const fullDeck: Card[] = suits.flatMap(suit =>
  ranks.map(rank => ({ suit, rank, id: `${rank}${suit.charAt(0)}` }))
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

// Big Two Game Logic

function getHandValue(cards: Card[]): HandValue | null {
  if (cards.length === 0) return null;
  const sorted = sortCards(cards);

  // Singles
  if (sorted.length === 1) {
    return { type: 'single', value: rankOrder[sorted[0].rank] * 4 + suitOrder[sorted[0].suit], cards: sorted };
  }

  // Pairs
  if (sorted.length === 2 && sorted[0].rank === sorted[1].rank) {
    return { type: 'pair', value: rankOrder[sorted[1].rank] * 4 + suitOrder[sorted[1].suit], cards: sorted };
  }

  // Triples
  if (sorted.length === 3 && sorted[0].rank === sorted[1].rank && sorted[1].rank === sorted[2].rank) {
    return { type: 'triple', value: rankOrder[sorted[0].rank], cards: sorted };
  }

  // 5-card hands
  if (sorted.length === 5) {
    const isFlush = sorted.every(c => c.suit === sorted[0].suit);
    const ranks = sorted.map(c => rankOrder[c.rank]);
    const isStraight = ranks.every((r, i) => i === 0 || r === ranks[i - 1] + 1);

    // Straight Flush
    if (isStraight && isFlush) {
      return { type: 'straightFlush', value: 400 + ranks[4] * 4 + suitOrder[sorted[4].suit], cards: sorted };
    }

    // Four of a kind
    const rankCounts: Record<string, number> = {};
    for (const card of sorted) {
      rankCounts[card.rank] = (rankCounts[card.rank] || 0) + 1;
    }
    const fourRank = Object.keys(rankCounts).find(r => rankCounts[r] === 4);
    if (fourRank) {
      return { type: 'fourOfAKind', value: 300 + rankOrder[fourRank as Rank], cards: sorted };
    }

    // Full House
    const threeRank = Object.keys(rankCounts).find(r => rankCounts[r] === 3);
    const pairRank = Object.keys(rankCounts).find(r => rankCounts[r] === 2);
    if (threeRank && pairRank) {
      return { type: 'fullHouse', value: 200 + rankOrder[threeRank as Rank], cards: sorted };
    }

    // Flush
    if (isFlush) {
      return { type: 'flush', value: 100 + suitOrder[sorted[0].suit] * 13 + ranks[4], cards: sorted };
    }

    // Straight
    if (isStraight) {
      return { type: 'straight', value: ranks[4] * 4 + suitOrder[sorted[4].suit], cards: sorted };
    }
  }

  return null;
}


export function isValidPlay(play: Card[], lastPlay: Card[]): boolean {
  const playHand = getHandValue(play);

  if (!playHand) return false; // Not a valid combination

  // If it's the first play of a round, any valid hand is okay.
  if (lastPlay.length === 0) {
    return true;
  }

  const lastHand = getHandValue(lastPlay);

  if (!lastHand) return true; // Should not happen, but if last hand was invalid...

  // Must be the same number of cards
  if (playHand.cards.length !== lastHand.cards.length) {
    return false;
  }
  
  // 5-card hands have a hierarchy
  const fiveCardHierarchy: Record<HandType, number> = {
    'straight': 1, 'flush': 2, 'fullHouse': 3, 'fourOfAKind': 4, 'straightFlush': 5,
    'single': 0, 'pair': 0, 'triple': 0 // Not 5-card hands
  };
  
  const playHierarchy = fiveCardHierarchy[playHand.type] || 0;
  const lastHierarchy = fiveCardHierarchy[lastHand.type] || 0;

  if (playHand.cards.length === 5 && lastHand.cards.length === 5) {
     if(playHierarchy > lastHierarchy) return true;
     if(playHierarchy < lastHierarchy) return false;
  }

  // If same type, compare values
  return playHand.value > lastHand.value;
}

export function findPossibleMoves(playerHand: Card[], lastPlayedHand: Card[]): Card[][] {
  const possibleMoves: Card[][] = [];
  const n = playerHand.length;
  const handValue = getHandValue(lastPlayedHand);
  const requiredLength = handValue ? handValue.cards.length : -1;

  const generateCombinations = (startIndex: number, currentCombo: Card[]) => {
    if (requiredLength !== -1 && currentCombo.length > requiredLength) return;

    if (currentCombo.length > 0) {
       if (requiredLength === -1 || currentCombo.length === requiredLength) {
           if (isValidPlay(currentCombo, lastPlayedHand)) {
             possibleMoves.push(currentCombo);
           }
       }
    }

    if (currentCombo.length === 5) return;

    for (let i = startIndex; i < n; i++) {
      currentCombo.push(playerHand[i]);
      generateCombinations(i + 1, currentCombo);
      currentCombo.pop();
    }
  };

  if (requiredLength === -1) {
    // any combination is possible
    const combos = (length: number) => {
        const tempMoves: Card[][] = [];
        const generate = (start: number, combo: Card[]) => {
            if (combo.length === length) {
                if (getHandValue(combo)) tempMoves.push([...combo]);
                return;
            }
            for (let i = start; i < playerHand.length; i++) {
                combo.push(playerHand[i]);
                generate(i + 1, combo);
                combo.pop();
            }
        }
        generate(0, []);
        return tempMoves;
    }
    return [...combos(1), ...combos(2), ...combos(3), ...combos(5)].filter(m => getHandValue(m));

  } else {
    // must match length of last played hand
    const generate = (start: number, combo: Card[]) => {
        if (combo.length === requiredLength) {
            if (isValidPlay(combo, lastPlayedHand)) possibleMoves.push([...combo]);
            return;
        }
        for (let i = start; i < playerHand.length; i++) {
            combo.push(playerHand[i]);
            generate(i + 1, combo);
            combo.pop();
        }
    }
    generate(0, []);
  }

  return possibleMoves;
}
