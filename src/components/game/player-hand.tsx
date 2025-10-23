'use client';

import { Card } from '@/lib/types';
import { CardDisplay } from './card-display';
import { motion } from 'framer-motion';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

interface PlayerHandProps {
  hand: Card[];
  selectedCards: Card[];
  onCardSelect: (card: Card) => void;
}

export function PlayerHand({ hand, selectedCards, onCardSelect }: PlayerHandProps) {
  const cardWidthRem = 5; // Corresponds to w-20
  const overlapRem = 2; // Adjust this value to control the overlap
  const handWidth = hand.length > 0 ? (hand.length - 1) * overlapRem + cardWidthRem : 0;

  return (
    <ScrollArea className="max-w-[80vw] lg:max-w-[60vw] whitespace-nowrap">
      <div className="flex justify-center items-end h-40 pb-1">
        <div className="relative flex justify-center" style={{ width: `${handWidth}rem` }}>
          {hand.map((card, index) => {
            const isSelected = selectedCards.some(sc => sc.id === card.id);
            return (
              <motion.div
                key={card.id}
                className="absolute"
                style={{
                  left: `${index * overlapRem}rem`,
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
       <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
}
