/** SM-2 quality grade accepted by the backend (0-5). */
export type ReviewQuality = 0 | 1 | 2 | 3 | 4 | 5;

export type CardStage = 'new' | 'learning' | 'mature';

/** Mirrors FlashcardSetDto. */
export interface FlashcardSet {
  id: number;
  studentId: number;
  title: string;
  description: string | null;
  cardCount: number;
}

/** Mirrors FlashcardDto. */
export interface Flashcard {
  id: number;
  setId: number;
  frontText: string;
  backText: string;
}

/** Mirrors FlashcardProgressDto. `id` is null for a card that was never reviewed. */
export interface FlashcardProgress {
  id: number | null;
  studentId: number;
  flashcardId: number;
  easinessFactor: number;
  intervalDays: number;
  repetitionCount: number;
  nextReviewAt: string | null;
  lastReviewedAt: string | null;
}

/** Mirrors FlashcardReviewDto. */
export interface FlashcardReview {
  id: number;
  studentId: number;
  flashcardId: number;
  reviewedAt: string;
  quality: ReviewQuality;
}

/** Mirrors ReviewResultDto. */
export interface ReviewResult {
  review: FlashcardReview;
  progress: FlashcardProgress;
}

/** Mirrors FlashcardSetStatsDto. `dueToday` includes cards that were never reviewed. */
export interface SetStats {
  setId: number;
  totalCards: number;
  newCards: number;
  learningCards: number;
  matureCards: number;
  dueToday: number;
  averageEasinessFactor: number;
}

/** Mirrors DueCountBySetDto. */
export interface DueCountBySet {
  setId: number;
  setTitle: string;
  dueCount: number;
}

/** Mirrors TotalDueStatsDto. Sets with nothing due are omitted from `bySet`. */
export interface TotalDue {
  totalDue: number;
  bySet: DueCountBySet[];
}

export interface SetPayload {
  title: string;
  description?: string;
}

export interface CardPayload {
  frontText: string;
  backText: string;
}

export interface CreateCardRequest extends CardPayload {
  setId: number;
}

export interface ReviewRequest {
  flashcardId: number;
  quality: ReviewQuality;
}