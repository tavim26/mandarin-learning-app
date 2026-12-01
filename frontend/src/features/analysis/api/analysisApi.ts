import type { AxiosResponse } from 'axios';
import { apiClient } from '@/shared/api/client';
import type {
  Analysis,
  AnalysisSummary,
  AnalysisToken,
  AnalyzeImageRequest,
  AnalyzeTextRequest,
  HistoryQuery,
  Paged,
  SourceType,
  StudentStats,
} from '../model/types';

const BASE = '/api/analysis';

/** The first OCR request loads the recognition model on the server, which can take a while. */
const OCR_TIMEOUT_MS = 120_000;

const unwrap = <T>(response: AxiosResponse<T>): T => response.data;
const done = (): void => undefined;

interface TokenDto {
  hanzi: string;
  pinyin: string | null;
  translation: string | null;
  hsk_level: number | null;
  position_index: number;
  pos: string | null;
}

interface SummaryDto {
  id: number;
  student_id: number;
  raw_text: string;
  source_type: SourceType;
  overall_hsk_level: number | null;
  created_at: string;
  translated_text: string | null;
  translation_language: string | null;
}

interface AnalysisDto extends SummaryDto {
  tokens: TokenDto[];
}

interface PageDto<T> {
  items: T[];
  total: number;
  page: number;
  size: number;
  total_pages: number;
}

interface PreviewDto {
  tokens: Omit<TokenDto, 'translation'>[];
}

interface StudentStatsDto {
  token_distribution: { hsk_level: number | null; token_count: number }[];
  source_type_split: Record<string, number>;
  unique_chars_per_hsk_level: {
    hsk_level: number;
    unique_count: number;
    total_in_level: number;
    percentage: number;
  }[];
}

function toToken(dto: Omit<TokenDto, 'translation'> & { translation?: string | null }): AnalysisToken {
  return {
    hanzi: dto.hanzi,
    pinyin: dto.pinyin,
    translation: dto.translation ?? null,
    hskLevel: dto.hsk_level,
    positionIndex: dto.position_index,
    pos: dto.pos,
  };
}

function toSummary(dto: SummaryDto): AnalysisSummary {
  return {
    id: dto.id,
    studentId: dto.student_id,
    rawText: dto.raw_text,
    sourceType: dto.source_type,
    overallHskLevel: dto.overall_hsk_level,
    createdAt: dto.created_at,
    translatedText: dto.translated_text,
    translationLanguage: dto.translation_language,
  };
}

function toAnalysis(dto: AnalysisDto): Analysis {
  return { ...toSummary(dto), tokens: dto.tokens.map(toToken) };
}

function toPage<D, T>(dto: PageDto<D>, map: (item: D) => T): Paged<T> {
  return {
    items: dto.items.map(map),
    total: dto.total,
    page: dto.page,
    size: dto.size,
    totalPages: dto.total_pages,
  };
}

function toStudentStats(dto: StudentStatsDto): StudentStats {
  return {
    tokenDistribution: dto.token_distribution.map((row) => ({
      hskLevel: row.hsk_level,
      tokenCount: row.token_count,
    })),
    sourceSplit: dto.source_type_split,
    vocabularyCoverage: dto.unique_chars_per_hsk_level.map((row) => ({
      hskLevel: row.hsk_level,
      uniqueWords: row.unique_count,
      totalWords: row.total_in_level,
      percentage: row.percentage,
    })),
  };
}

export const analysisApi = {
  analyzeText: (request: AnalyzeTextRequest) =>
    apiClient
      .post<AnalysisDto>(`${BASE}/text`, {
        raw_text: request.rawText,
        translation_language: request.translationLanguage,
      })
      .then(unwrap)
      .then(toAnalysis),

  analyzeImage: (request: AnalyzeImageRequest) => {
    const form = new FormData();
    form.append('image', request.image);
    form.append('translation_language', request.translationLanguage);
    // No Content-Type header: axios adds multipart/form-data together with its boundary.
    return apiClient.post<AnalysisDto>(`${BASE}/ocr`, form, { timeout: OCR_TIMEOUT_MS }).then(unwrap).then(toAnalysis);
  },

  /** A read-only operation that uses POST because the text can be up to 5000 characters. */
  preview: (text: string) =>
    apiClient
      .post<PreviewDto>(`${BASE}/preview`, { text })
      .then(unwrap)
      .then((dto) => dto.tokens.map(toToken)),

  list: (studentId: number, query: HistoryQuery) =>
    apiClient
      .get<PageDto<SummaryDto>>(`${BASE}/student/${studentId}`, {
        params: {
          page: query.page,
          size: query.size,
          source_type: query.source ?? undefined,
          hsk_level: query.hskLevel ?? undefined,
          sort_order: query.sort,
        },
      })
      .then(unwrap)
      .then((page) => toPage(page, toSummary)),

  get: (analysisId: number) => apiClient.get<AnalysisDto>(`${BASE}/${analysisId}`).then(unwrap).then(toAnalysis),
  remove: (analysisId: number) => apiClient.delete(`${BASE}/${analysisId}`).then(done),

  getStudentStats: (studentId: number) =>
    apiClient.get<StudentStatsDto>(`${BASE}/student/${studentId}/stats`).then(unwrap).then(toStudentStats),
};