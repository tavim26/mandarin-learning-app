export type SourceType = 'MANUAL' | 'OCR';
export type SortOrder = 'newest' | 'oldest';
export type TranslationLanguage = 'en' | 'ro' | 'de' | 'es' | 'fr';

/** One word (or punctuation mark) of an analyzed text. `translation` is null in a live preview. */
export interface AnalysisToken {
  hanzi: string;
  pinyin: string | null;
  translation: string | null;
  /** Null for words that are not in the HSK vocabulary. */
  hskLevel: number | null;
  positionIndex: number;
  /** Human-readable part of speech, e.g. "noun" or "punctuation". */
  pos: string | null;
}

/** Domain view of AnalysisSummaryResponse. */
export interface AnalysisSummary {
  id: number;
  studentId: number;
  rawText: string;
  sourceType: SourceType;
  overallHskLevel: number | null;
  createdAt: string;
  translatedText: string | null;
  translationLanguage: string | null;
}

/** Domain view of AnalysisResponse. */
export interface Analysis extends AnalysisSummary {
  tokens: AnalysisToken[];
}

export interface Paged<T> {
  items: T[];
  total: number;
  /** 1-based. */
  page: number;
  size: number;
  totalPages: number;
}

export interface AnalyzeTextRequest {
  rawText: string;
  translationLanguage: TranslationLanguage;
}

export interface AnalyzeImageRequest {
  image: File;
  translationLanguage: TranslationLanguage;
}

export interface HistoryQuery {
  page: number;
  size: number;
  source: SourceType | null;
  hskLevel: number | null;
  sort: SortOrder;
}

/** Tokens found in the student's texts per HSK level; `hskLevel` is null for words without a level. */
export interface TokenDistribution {
  hskLevel: number | null;
  tokenCount: number;
}

/** How many distinct words of one HSK level the student has met in analyzed texts. */
export interface VocabularyCoverage {
  hskLevel: number;
  uniqueWords: number;
  totalWords: number;
  /** 0-100, rounded to two decimals by the backend. */
  percentage: number;
}

/** Domain view of StudentStatsResponse from text-analysis-service. */
export interface StudentStats {
  tokenDistribution: TokenDistribution[];
  /** Analyses per source type (MANUAL or OCR). */
  sourceSplit: Record<string, number>;
  vocabularyCoverage: VocabularyCoverage[];
}