import type { AnalysisToken } from './types';

const MAX_CARD_TEXT_LENGTH = 2000;

// The backend labels these tokens through its POS_LABELS table; everything else is a word.
const NON_WORD_POS = new Set(['punctuation', 'symbol']);

export function isWordToken(token: AnalysisToken): boolean {
  return token.pos === null || !NON_WORD_POS.has(token.pos);
}

export interface VocabularyEntry {
  token: AnalysisToken;
  count: number;
}

/** The distinct words of a text, in order of first appearance. */
export function vocabularyOf(tokens: readonly AnalysisToken[]): VocabularyEntry[] {
  const entries = new Map<string, VocabularyEntry>();
  for (const token of tokens) {
    if (!isWordToken(token)) {
      continue;
    }
    const existing = entries.get(token.hanzi);
    if (existing) {
      existing.count += 1;
    } else {
      entries.set(token.hanzi, { token, count: 1 });
    }
  }
  return [...entries.values()];
}

/** The back side of the flashcard created from a word: pinyin and meaning. */
export function flashcardBack(token: AnalysisToken): string {
  const text = [token.pinyin, token.translation].filter(Boolean).join(' · ');
  return (text || token.hanzi).slice(0, MAX_CARD_TEXT_LENGTH);
}

/** A single-line preview of a long text, cut on whole characters. */
export function excerpt(text: string, maxLength = 120): string {
  const characters = Array.from(text);
  return characters.length > maxLength ? `${characters.slice(0, maxLength).join('')}…` : text;
}