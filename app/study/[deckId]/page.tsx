'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { Card, Deck, ReviewRecord } from '@/types';
import { Flashcard } from '@/components/Flashcard';
import { ProgressBar } from '@/components/ProgressBar';
import { useProgress } from '@/hooks/useProgress';
import { useSpacedRepetition } from '@/hooks/useSpacedRepetition';
import decks from '@/data/decks';

export default function StudyPage() {
  const params = useParams();
  const router = useRouter();
  const deckId = params.deckId as string;

  const [deck, setDeck] = useState<Deck | null>(null);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [studyCards, setStudyCards] = useState<Card[]>([]);

  const { isLoaded, getCardProgress, updateCardProgress, getMasteredCount, progress } = useProgress(deckId);
  const { getNextReviewDate, isDueForReview } = useSpacedRepetition();

  useEffect(() => {
    const selectedDeck = decks[deckId];
    if (!selectedDeck) {
      router.push('/');
      return;
    }
    setDeck(selectedDeck);

    if (isLoaded) {
      const cardsToStudy = selectedDeck.cards.filter(card => {
        const progress = getCardProgress(card.id);
        return isDueForReview(progress);
      });

      if (cardsToStudy.length === 0) {
        setStudyCards(selectedDeck.cards.slice(0, 5));
      } else {
        setStudyCards(cardsToStudy);
      }
      setCurrentCardIndex(0);
    }
  }, [deckId, isLoaded]);

  if (!deck || !isLoaded) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-b from-blue-50 to-white">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  if (studyCards.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
        <header className="bg-white shadow">
          <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
            <Link href="/" className="text-blue-600 hover:text-blue-700 font-semibold">
              ← Back to Decks
            </Link>
            <h1 className="text-2xl font-bold text-gray-800">{deck.title}</h1>
            <div className="w-20"></div>
          </div>
        </header>

        <main className="max-w-4xl mx-auto px-6 py-16 text-center">
          <div className="bg-white rounded-lg shadow-lg p-12">
            <p className="text-4xl mb-4">🎉</p>
            <h2 className="text-3xl font-bold text-gray-800 mb-2">All caught up!</h2>
            <p className="text-gray-600 mb-6">
              There are no cards due for review right now. You've mastered {getMasteredCount()} out of{' '}
              {deck.cards.length} cards in this deck.
            </p>
            <Link
              href="/"
              className="inline-block bg-blue-600 text-white font-semibold py-2 px-6 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Back to Decks
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const currentCard = studyCards[currentCardIndex];
  const currentProgress = getCardProgress(currentCard.id);
  // Calculate from progress state to ensure it's always current
  const masteredCount = Array.from(progress.values()).filter(r => r.status === 'mastered').length;

  const handleKnowIt = () => {
    const nextRecord = getNextReviewDate(5, currentProgress); // Quality 5 = perfect
    updateCardProgress(currentCard.id, nextRecord);
    // Trigger storage event to sync with home page
    window.dispatchEvent(new StorageEvent('storage', {
      key: 'ai-flashcard-progress',
      newValue: localStorage.getItem('ai-flashcard-progress')
    }));
    moveToNextCard();
  };

  const handleStillLearning = () => {
    const nextRecord = getNextReviewDate(2, currentProgress); // Quality 2 = needs practice
    updateCardProgress(currentCard.id, nextRecord);
    // Trigger storage event to sync with home page
    window.dispatchEvent(new StorageEvent('storage', {
      key: 'ai-flashcard-progress',
      newValue: localStorage.getItem('ai-flashcard-progress')
    }));
    moveToNextCard();
  };

  const moveToNextCard = () => {
    if (currentCardIndex < studyCards.length - 1) {
      setCurrentCardIndex(currentCardIndex + 1);
      setIsFlipped(false);
    } else {
      // Completed all cards in this session
      router.push('/');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="text-blue-600 hover:text-blue-700 font-semibold">
            ← Back to Decks
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">{deck.title}</h1>
            <p className="text-sm text-gray-500 mt-1">
              Card {currentCardIndex + 1} of {studyCards.length}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-600">Reviewed</p>
            <p className="text-xl font-bold text-blue-600">{progress.size}</p>
          </div>
        </div>
      </header>

      {/* Progress Bar */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <ProgressBar current={currentCardIndex} total={studyCards.length} showLabel />
        </div>
      </div>

      {/* Main Study Area */}
      <main className="max-w-4xl mx-auto px-6 py-12">
        {/* Flashcard */}
        <div className="mb-8">
          <Flashcard card={currentCard} onFlip={setIsFlipped} />
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 justify-center">
          <button
            onClick={handleStillLearning}
            className="px-8 py-3 bg-gray-500 text-white font-semibold rounded-lg hover:bg-gray-600 transition-colors"
          >
            📚 Still Learning
          </button>
          <button
            onClick={handleKnowIt}
            className="px-8 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors"
          >
            ✓ Know It
          </button>
        </div>

        {/* Card Info */}
        <div className="mt-12 bg-white rounded-lg shadow p-6 border border-gray-200">
          <h3 className="text-sm font-semibold text-gray-600 uppercase mb-2">Card Progress</h3>
          {currentProgress ? (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-gray-600">Status</p>
                <p className="text-lg font-semibold text-blue-600">
                  {currentProgress.status.charAt(0).toUpperCase() + currentProgress.status.slice(1)}
                </p>
              </div>
              <div>
                <p className="text-gray-600">Interval</p>
                <p className="text-lg font-semibold text-blue-600">{currentProgress.interval} days</p>
              </div>
              <div>
                <p className="text-gray-600">Ease Factor</p>
                <p className="text-lg font-semibold text-blue-600">
                  {currentProgress.easeFactor.toFixed(2)}
                </p>
              </div>
              <div>
                <p className="text-gray-600">Next Review</p>
                <p className="text-lg font-semibold text-blue-600">
                  {new Date(currentProgress.nextReview).toLocaleDateString()}
                </p>
              </div>
            </div>
          ) : (
            <p className="text-gray-500">This is a new card. Your rating will determine the next review date.</p>
          )}
        </div>
      </main>
    </div>
  );
}
