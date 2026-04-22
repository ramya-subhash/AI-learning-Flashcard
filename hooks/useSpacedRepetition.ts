'use client';

import { ReviewRecord } from '@/types';

/**
 * SM-2 Spaced Repetition Algorithm
 * Quality scale: 0-5
 * - 0-2: Incorrect/difficult → interval resets
 * - 3-5: Correct → interval increases
 */
export function useSpacedRepetition() {
  const getNextReviewDate = (quality: number, currentRecord?: ReviewRecord): ReviewRecord => {
    const now = new Date();

    // Default new card
    if (!currentRecord) {
      if (quality >= 3) {
        // First successful review → 1 day
        const nextDate = new Date(now);
        nextDate.setDate(nextDate.getDate() + 1);
        return {
          interval: 1,
          easeFactor: 2.5,
          nextReview: nextDate.toISOString(),
          status: 'learning',
        };
      } else {
        // Failed → try again tomorrow
        const nextDate = new Date(now);
        nextDate.setDate(nextDate.getDate() + 1);
        return {
          interval: 1,
          easeFactor: 2.5,
          nextReview: nextDate.toISOString(),
          status: 'new',
        };
      }
    }

    // Existing card
    const { interval, easeFactor } = currentRecord;

    if (quality < 3) {
      // Failed → reset to 1 day, back to learning/new
      const nextDate = new Date(now);
      nextDate.setDate(nextDate.getDate() + 1);
      return {
        interval: 1,
        easeFactor: Math.max(1.3, easeFactor - 0.2),
        nextReview: nextDate.toISOString(),
        status: 'learning',
      };
    }

    // Passed → increase interval
    let newInterval: number;
    if (interval === 1) {
      newInterval = 3;
    } else if (interval === 3) {
      newInterval = 7;
    } else {
      newInterval = Math.round(interval * easeFactor);
    }

    // Calculate new ease factor using SM-2 formula
    const newEaseFactor = Math.max(
      1.3,
      easeFactor + 0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)
    );

    // Determine status
    let status: 'new' | 'learning' | 'mastered' = 'learning';
    if (newInterval > 20) {
      status = 'mastered';
    }

    const nextDate = new Date(now);
    nextDate.setDate(nextDate.getDate() + newInterval);

    return {
      interval: newInterval,
      easeFactor: newEaseFactor,
      nextReview: nextDate.toISOString(),
      status,
    };
  };

  const isDueForReview = (record: ReviewRecord | undefined): boolean => {
    if (!record) return true; // New cards are always due
    const now = new Date();
    const nextReview = new Date(record.nextReview);
    return now >= nextReview;
  };

  const getDaysUntilReview = (record: ReviewRecord | undefined): number => {
    if (!record) return 0; // New cards due now
    const now = new Date();
    const nextReview = new Date(record.nextReview);
    const diff = nextReview.getTime() - now.getTime();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return Math.max(0, days);
  };

  const getStatusLabel = (status: 'new' | 'learning' | 'mastered'): string => {
    const labels = {
      new: 'New',
      learning: 'Learning',
      mastered: 'Mastered',
    };
    return labels[status];
  };

  return {
    getNextReviewDate,
    isDueForReview,
    getDaysUntilReview,
    getStatusLabel,
  };
}
