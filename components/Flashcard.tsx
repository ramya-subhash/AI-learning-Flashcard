'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card } from '@/types';

interface FlashcardProps {
  card: Card;
  onFlip?: (isFlipped: boolean) => void;
}

export function Flashcard({ card, onFlip }: FlashcardProps) {
  const [isFlipped, setIsFlipped] = useState(false);

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
    onFlip?.(!isFlipped);
  };

  return (
    <div className="h-64 cursor-pointer perspective" onClick={handleFlip}>
      <motion.div
        initial={false}
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.6, ease: 'easeInOut' }}
        style={{ transformStyle: 'preserve-3d' }}
        className="w-full h-full"
      >
        {/* Front of card */}
        <motion.div
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
          }}
          className="absolute w-full h-full bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg shadow-lg p-6 flex items-center justify-center border-2 border-blue-200"
        >
          <div className="text-center">
            <p className="text-sm text-gray-500 mb-3">Front</p>
            <p className="text-xl font-semibold text-gray-800">{card.front}</p>
            <p className="text-xs text-gray-400 mt-4">Click to reveal answer</p>
          </div>
        </motion.div>

        {/* Back of card */}
        <motion.div
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
          }}
          className="absolute w-full h-full bg-gradient-to-br from-green-50 to-green-100 rounded-lg shadow-lg p-6 flex items-center justify-center border-2 border-green-200"
        >
          <div className="text-center">
            <p className="text-sm text-gray-500 mb-3">Answer</p>
            <p className="text-lg font-medium text-gray-800 leading-relaxed">{card.back}</p>
            {card.tags && card.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 justify-center mt-4">
                {card.tags.map(tag => (
                  <span
                    key={tag}
                    className="px-2 py-1 text-xs bg-green-200 text-green-800 rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
