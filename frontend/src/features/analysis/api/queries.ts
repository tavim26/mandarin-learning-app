import { keepPreviousData, skipToken, useQuery } from '@tanstack/react-query';
import { useSession } from '@/features/auth';
import { containsChinese } from '@/shared/lib/chinese';
import { MAX_TEXT_LENGTH } from '../model/limits';
import type { HistoryQuery } from '../model/types';
import { analysisApi } from './analysisApi';
import { analysisKeys } from './queryKeys';

export function useStudentStats() {
  const userId = useSession()?.userId;
  return useQuery({
    queryKey: analysisKeys.stats(userId),
    queryFn: userId === undefined ? skipToken : () => analysisApi.getStudentStats(userId),
  });
}

export function useAnalyses(query: HistoryQuery) {
  const userId = useSession()?.userId;
  return useQuery({
    queryKey: analysisKeys.list(userId, query),
    queryFn: userId === undefined ? skipToken : () => analysisApi.list(userId, query),
    // Keeps the current page on screen while the next one loads, instead of flashing a spinner.
    placeholderData: keepPreviousData,
  });
}

export function useAnalysis(analysisId: number) {
  const userId = useSession()?.userId;
  return useQuery({
    queryKey: analysisKeys.detail(userId, analysisId),
    queryFn: userId === undefined ? skipToken : () => analysisApi.get(analysisId),
  });
}


export function useTextPreview(text: string) {
  const userId = useSession()?.userId;
  const canPreview = containsChinese(text) && text.length <= MAX_TEXT_LENGTH;
  return useQuery({
    queryKey: analysisKeys.preview(userId, text),
    queryFn: userId === undefined || !canPreview ? skipToken : () => analysisApi.preview(text),
    // The result depends only on the text, so it never goes stale.
    staleTime: Infinity,
    gcTime: 60_000,
    refetchOnWindowFocus: false,
    placeholderData: keepPreviousData,
  });
}