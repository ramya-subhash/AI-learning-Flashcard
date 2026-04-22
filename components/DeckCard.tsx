'use client';

import Link from 'next/link';
import { Deck } from '@/types';
import { ProgressBar } from './ProgressBar';

interface DeckCardProps {
  deck: Deck;
  reviewedCount?: number;
  masteredCount?: number;
}

export function DeckCard({ deck, reviewedCount = 0, masteredCount = 0 }: DeckCardProps) {
  const cardCount = deck.cards.length;
  const progressPercent = cardCount > 0 ? Math.round((reviewedCount / cardCount) * 100) : 0;

  return (
    <Link href={`/study/${deck.id}`}>
      <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-6 cursor-pointer h-full border border-gray-200 hover:border-blue-300">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h3 className="text-lg font-bold text-gray-800">{deck.title}</h3>
            <p className="text-sm text-gray-600 mt-1">{deck.description}</p>
          </div>
        </div>

        <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-100">
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wider">Progress</p>
            <p className="text-2xl font-bold text-blue-600">{progressPercent}%</p>
            <p className="text-xs text-gray-500 mt-1">
              {reviewedCount} / {cardCount} reviewed
            </p>
            {masteredCount > 0 && (
              <p className="text-xs text-gray-400 mt-1">
                {masteredCount} mastered
              </p>
            )}
          </div>
          <div className="flex-1 ml-4">
            <ProgressBar current={reviewedCount} total={cardCount} />
          </div>
        </div>
      </div>
    </Link>
  );
}
