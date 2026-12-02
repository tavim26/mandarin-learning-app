import type { Flashcard, CardStage, FlashcardProgress, ReviewQuality } from './types';

export const MATURE_INTERVAL_DAYS = 21;

export const MAX_CARDS_PER_SESSION = 30;

export interface ReviewItem {
  card: Flashcard;
  stage: CardStage;
}

export function stageOf(progress: FlashcardProgress): CardStage {
  if (progress.id === null) {
    return 'new';
  }
  return progress.intervalDays >= MATURE_INTERVAL_DAYS ? 'mature' : 'learning';
}

export interface RatingOption {
  key: string;
  label: string;
  hint: string;
  quality: ReviewQuality;
  shortcut: string;
}

/**
 * Button -> SM-2 quality. Sm2Scheduler treats quality < 3 as a failed recall (repetitions reset,
 * interval back to 1 day), so only "Again" may map below 3.
 */
export const RATING_OPTIONS = [
  { key: 'again', label: 'Again', hint: 'Forgot it', quality: 1, shortcut: '1' },
  { key: 'hard', label: 'Hard', hint: 'Recalled with effort', quality: 3, shortcut: '2' },
  { key: 'good', label: 'Good', hint: 'Recalled', quality: 4, shortcut: '3' },
  { key: 'easy', label: 'Easy', hint: 'Instant recall', quality: 5, shortcut: '4' },
] as const satisfies readonly RatingOption[];

export type RatingChoice = (typeof RATING_OPTIONS)[number];
export type RatingKey = RatingChoice['key'];