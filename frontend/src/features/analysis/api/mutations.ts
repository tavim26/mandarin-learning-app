import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useSession } from '@/features/auth';
import type { Analysis } from '../model/types';
import { analysisApi } from './analysisApi';
import { analysisKeys } from './queryKeys';

function useAnalysisCache() {
  const queryClient = useQueryClient();
  const userId = useSession()?.userId;

  const refreshListsAndStats = () => {
    void queryClient.invalidateQueries({ queryKey: analysisKeys.lists(userId) });
    void queryClient.invalidateQueries({ queryKey: analysisKeys.stats(userId) });
  };

  return {
    remember: (analysis: Analysis) => {
      queryClient.setQueryData(analysisKeys.detail(userId, analysis.id), analysis);
      refreshListsAndStats();
    },
    refreshListsAndStats,
  };
}

export function useAnalyzeText() {
  const cache = useAnalysisCache();
  return useMutation({
    mutationFn: analysisApi.analyzeText,
    onSuccess: cache.remember,
  });
}

export function useAnalyzeImage() {
  const cache = useAnalysisCache();
  return useMutation({
    mutationFn: analysisApi.analyzeImage,
    onSuccess: cache.remember,
  });
}

export function useDeleteAnalysis() {
  const cache = useAnalysisCache();
  return useMutation({
    mutationFn: (analysisId: number) => analysisApi.remove(analysisId),
    onSuccess: cache.refreshListsAndStats,
  });
}