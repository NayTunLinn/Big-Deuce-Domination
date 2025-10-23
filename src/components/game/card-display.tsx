
'use client';

import { cn } from '@/lib/utils';
import type { Card, Suit } from '@/lib/types';
import { ClubIcon } from '../icons/club-icon';
import { DiamondIcon } from '../icons/diamond-icon';
import { HeartIcon } from '../icons/heart-icon';
import { SpadeIcon } from '../icons/spade-icon';
import { motion } from 'framer-motion';

interface CardDisplayProps {
  card?: Card;
  isFaceDown?: boolean;
  isSelected?: boolean;
  onCardClick?: (card: Card) => void;
  className?: string;
}

const suitIcons: Record<Suit, (props: { className?: string }) => JSX.Element> = {
  Spades: SpadeIcon,
  Hearts: HeartIcon,
  Clubs: ClubIcon,
  Diamonds: DiamondIcon,
};

const suitColors: Record<Suit, string> = {
  Spades: 'text-foreground',
  Clubs: 'text-foreground',
  Hearts: 'text-primary',
  Diamonds: 'text-primary',
};

export function CardDisplay({
  card,
  isFaceDown = false,
  isSelected = false,
  onCardClick,
  className,
}: CardDisplayProps) {
  if (isFaceDown) {
    return (
      <div
        className={cn(
          'w-20 h-28 bg-primary rounded-lg shadow-md border-2 border-primary-foreground/50 flex items-center justify-center',
          className
        )}
      >
        <div className="w-16 h-24 rounded-md border-2 border-dashed border-primary-foreground/30"></div>
      </div>
    );
  }

  if (!card) return null;

  const SuitIcon = suitIcons[card.suit];

  const handleCardClick = () => {
    if (onCardClick) {
      onCardClick(card);
    }
  };

  return (
    <motion.div
      layout
      animate={{ 
        y: isSelected ? -25 : 0,
        scale: isSelected ? 1.05 : 1,
      }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
      onClick={handleCardClick}
      className={cn(
        'w-20 h-28 bg-card rounded-lg shadow-lg border border-border cursor-pointer relative font-headline select-none transition-all duration-200 hover:shadow-accent/50 hover:-translate-y-2',
        isSelected && 'shadow-accent/80 ring-2 ring-accent',
        className
      )}
    >
      <div className={cn('absolute top-1 left-2 text-xl font-bold', suitColors[card.suit])}>
        {card.rank}
      </div>
      <SuitIcon className={cn('w-5 h-5 absolute top-2 right-2', suitColors[card.suit])} />
      <div className="flex items-center justify-center h-full">
        <SuitIcon className={cn('w-10 h-10', suitColors[card.suit], 'opacity-80')} />
      </div>
      <div className={cn('absolute bottom-1 right-2 text-xl font-bold transform rotate-180', suitColors[card.suit])}>
        {card.rank}
      </div>
    </motion.div>
  );
}
