import fundamentals from './fundamentals.json';
import promptEngineering from './prompt-engineering.json';
import aiProductStrategy from './ai-product-strategy.json';
import llmEcosystem from './llm-ecosystem.json';
import aiEvaluation from './ai-evaluation.json';
import glossary from './glossary.json';
import { Deck } from '@/types';

const decks: Record<string, Deck> = {
  fundamentals: fundamentals as Deck,
  'prompt-engineering': promptEngineering as Deck,
  'ai-product-strategy': aiProductStrategy as Deck,
  'llm-ecosystem': llmEcosystem as Deck,
  'ai-evaluation': aiEvaluation as Deck,
  glossary: glossary as Deck,
};

export default decks;
