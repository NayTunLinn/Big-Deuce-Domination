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
  return (
    <div className="flex justify-center items-end h-40">
      <div className="relative flex justify-center" style={{ width: `${hand.length * 2.5 + 3}rem` }}>
        {hand.map((card, index) => {
          const isSelected = selectedCards.some(sc => sc.id === card.id);
          return (
            <motion.div
              key={card.id}
              className="absolute"
              style={{
                left: `${index * 2.5}rem`,
                zIndex: index,
              }}
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <CardDisplay
                card={card}
                isSelected={isSelected}
                onCardClick={onCardSelect}
              />
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
