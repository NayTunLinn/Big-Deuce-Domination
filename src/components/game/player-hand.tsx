'use client';

import { Card } from '@/lib/types';
import { CardDisplay } from './card-display';
import { motion } from 'framer-motion';

interface PlayerHandProps {
  hand: Card[];
  selectedCards: Card[];
  onCardSelect: (card: Card) => void;
}

export function PlayerHand({ hand, selectedCards, onCardSelect }: PlayerHandProps) {
  const handWidth = '90vw';
  const cardWidth = 80; // Corresponds to w-20 in tailwind (5rem * 16px/rem)
  
  // Calculate overlap based on container width and number of cards
  // This is a simplified calculation and might need tweaking for perfection
  const overlap = hand.length > 1 ? Math.min(cardWidth * 0.75, (800 - cardWidth) / (hand.length - 1)) : 0;

  return (
    <div className="flex justify-center items-end h-40 w-full">
      <div className="relative flex justify-center" style={{ width: `${hand.length * (cardWidth - overlap) + overlap}px` }}>
        {hand.map((card, index) => {
          const isSelected = selectedCards.some((sc) => sc.id === card.id);
          return (
            <motion.div
              key={card.id}
              className="absolute"
              style={{
                left: `${index * (cardWidth - overlap)}px`,
                zIndex: index,
              }}
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <CardDisplay
                card={card}
                isSelected={isSelected}
                onCardSelect={onCardSelect}
              />
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
