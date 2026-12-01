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
  percentage: number;
}

/** Domain view of StudentStatsResponse from text-analysis-service. */
export interface StudentStats {
  tokenDistribution: TokenDistribution[];
  /** Analyses per source type (MANUAL or OCR). */
  sourceSplit: Record<string, number>;
  vocabularyCoverage: VocabularyCoverage[];
}