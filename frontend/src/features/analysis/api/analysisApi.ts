import type { AxiosResponse } from 'axios';
import { apiClient } from '@/shared/api/client';
import type { StudentStats } from '../model/types';

const BASE = '/api/analysis';

const unwrap = <T>(response: AxiosResponse<T>): T => response.data;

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
  getStudentStats: (studentId: number) =>
    apiClient.get<StudentStatsDto>(`${BASE}/student/${studentId}/stats`).then(unwrap).then(toStudentStats),
};