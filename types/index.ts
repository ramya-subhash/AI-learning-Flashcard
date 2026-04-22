export interface Card {
  id: string;
  front: string;
  back: string;
  tags?: string[];
}

export interface Deck {
  id: string;
  title: string;
  description: string;
  cards: Card[];
}

export interface ReviewRecord {
  interval: number;
  easeFactor: number;
  nextReview: string;
  status: 'new' | 'learning' | 'mastered';
}

export interface CardProgress {
  cardId: string;
  deckId: string;
  records: ReviewRecord;
}
