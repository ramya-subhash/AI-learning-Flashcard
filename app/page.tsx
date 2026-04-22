'use client';

import { useEffect, useState, useRef } from 'react';
import { Deck, ReviewRecord } from '@/types';
import { DeckCard } from '@/components/DeckCard';
import decks from '@/data/decks';

interface DeckProgress {
  [deckId: string]: {
    reviewed: number;
    mastered: number;
  };
}

export default function Home() {
  const [deckProgress, setDeckProgress] = useState<DeckProgress>({});
  const [isLoaded, setIsLoaded] = useState(false);
  const hasInitialized = useRef(false);

  const loadProgress = () => {
    try {
      const stored = localStorage.getItem('ai-flashcard-progress');
      const progressData = stored ? JSON.parse(stored) : {};

      const progress: DeckProgress = {};

      Object.values(decks).forEach((deck: Deck) => {
        let reviewedCount = 0;
        let masteredCount = 0;

        if (progressData[deck.id]) {
          Object.values(progressData[deck.id]).forEach((record: any) => {
            reviewedCount++;
            if (record.status === 'mastered') masteredCount++;
          });
        }

        progress[deck.id] = {
          reviewed: reviewedCount,
          mastered: masteredCount
        };
      });

      setDeckProgress(progress);
      setIsLoaded(true);
    } catch (error) {
      console.error('Error loading progress:', error);
      setIsLoaded(true);
    }
  };

  // Load on mount
  useEffect(() => {
    if (!hasInitialized.current) {
      loadProgress();
      hasInitialized.current = true;
    }
  }, []);

  // Listen for storage changes
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'ai-flashcard-progress' || e.key === null) {
        loadProgress();
      }
    };

    const handlePageShow = () => {
      loadProgress();
    };

    const handleFocus = () => {
      loadProgress();
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('pageshow', handlePageShow);
    window.addEventListener('focus', handleFocus);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('pageshow', handlePageShow);
      window.removeEventListener('focus', handleFocus);
    };
  }, []);

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-b from-blue-50 to-white">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  const deckList: Deck[] = Object.values(decks);

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg">
        <div className="max-w-6xl mx-auto px-6 py-8">
          <h1 className="text-4xl font-bold">📚 AI Flashcards</h1>
          <p className="text-blue-100 mt-2">Master AI/LLM concepts for Product Managers</p>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 py-4">
        {/* Info Section */}
        <section className="mb-4 bg-white rounded-lg shadow-md p-4 border border-gray-200">
          <h2 className="text-2xl font-bold text-gray-800 mb-3">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-base font-semibold text-blue-600 mb-1">📖 Learn</h3>
              <p className="text-sm text-gray-600">
                Click on a deck to start studying. Flip cards to reveal answers and test your knowledge.
              </p>
            </div>
            <div>
              <h3 className="text-base font-semibold text-blue-600 mb-1">✏️ Review</h3>
              <p className="text-sm text-gray-600">
                Rate your performance on each card. Difficult cards appear more often, mastered cards less.
              </p>
            </div>
            <div>
              <h3 className="text-base font-semibold text-blue-600 mb-1">🚀 Master</h3>
              <p className="text-sm text-gray-600">
                Using spaced repetition (SM-2 algorithm), you'll retain knowledge longer and study smarter.
              </p>
            </div>
          </div>
        </section>

        {/* Decks Section */}
        <h2 className="text-2xl font-bold text-gray-800 mt-8 mb-3">📚 Choose a Deck to Study</h2>

        {/* Decks Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {deckList.map(deck => (
            <DeckCard
              key={deck.id}
              deck={deck}
              reviewedCount={deckProgress[deck.id]?.reviewed || 0}
              masteredCount={deckProgress[deck.id]?.mastered || 0}
            />
          ))}
        </div>
      </main>
    </div>
  );
}
