'use client';

import { useState, useEffect, useCallback } from 'react';
import { ReviewRecord, CardProgress } from '@/types';

const STORAGE_KEY = 'ai-flashcard-progress';

interface ProgressData {
  [deckId: string]: {
    [cardId: string]: ReviewRecord;
  };
}

export function useProgress(deckId: string) {
  const [progress, setProgress] = useState<Map<string, ReviewRecord>>(new Map());
  const [isLoaded, setIsLoaded] = useState(false);

  // Load progress from localStorage
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    const data: ProgressData = stored ? JSON.parse(stored) : {};

    const deckProgress = new Map<string, ReviewRecord>();
    if (data[deckId]) {
      Object.entries(data[deckId]).forEach(([cardId, record]) => {
        deckProgress.set(cardId, record);
      });
    }

    setProgress(deckProgress);
    setIsLoaded(true);
  }, [deckId]);

  // Get progress for a specific card
  const getCardProgress = useCallback((cardId: string): ReviewRecord | undefined => {
    return progress.get(cardId);
  }, [progress]);

  // Update progress for a card
  const updateCardProgress = useCallback((cardId: string, record: ReviewRecord) => {
    const stored = localStorage.getItem(STORAGE_KEY);
    const data: ProgressData = stored ? JSON.parse(stored) : {};

    if (!data[deckId]) {
      data[deckId] = {};
    }

    data[deckId][cardId] = record;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));

    setProgress(prev => new Map(prev).set(cardId, record));
  }, [deckId]);

  // Get all cards mastered in this deck
  const getMasteredCount = useCallback((): number => {
    let count = 0;
    progress.forEach(record => {
      if (record.status === 'mastered') count++;
    });
    return count;
  }, [progress]);

  // Get all cards in learning state
  const getLearningCount = useCallback((): number => {
    let count = 0;
    progress.forEach(record => {
      if (record.status === 'learning') count++;
    });
    return count;
  }, [progress]);

  // Get all new cards
  const getNewCount = useCallback((): number => {
    let count = 0;
    progress.forEach(record => {
      if (record.status === 'new') count++;
    });
    return count;
  }, [progress]);

  return {
    isLoaded,
    getCardProgress,
    updateCardProgress,
    getMasteredCount,
    getLearningCount,
    getNewCount,
    progress,
  };
}
