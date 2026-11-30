import { skipToken, useQuery } from '@tanstack/react-query';
import { useSession } from '@/features/auth';
import { flashcardApi } from './flashcardApi';
import { flashcardKeys } from './queryKeys';
import { loadReviewQueue } from './reviewQueue';


export function useFlashcardSets() {
  const userId = useSession()?.userId;
  return useQuery({
    queryKey: flashcardKeys.list(userId),
    queryFn: userId === undefined ? skipToken : () => flashcardApi.listSets(userId),
  });
}

export function useFlashcardSet(setId: number) {
  const userId = useSession()?.userId;
  return useQuery({
    queryKey: flashcardKeys.set(userId, setId),
    queryFn: userId === undefined ? skipToken : () => flashcardApi.getSet(setId),
  });
}

export function useCards(setId: number) {
  const userId = useSession()?.userId;
  return useQuery({
    queryKey: flashcardKeys.cards(userId, setId),
    queryFn: userId === undefined ? skipToken : () => flashcardApi.listCards(setId),
  });
}

export function useSetStats(setId: number) {
  const userId = useSession()?.userId;
  return useQuery({
    queryKey: flashcardKeys.stats(userId, setId),
    queryFn: userId === undefined ? skipToken : () => flashcardApi.getSetStats(setId),
  });
}

export function useTotalDue() {
  const userId = useSession()?.userId;
  return useQuery({
    queryKey: flashcardKeys.due(userId),
    queryFn: userId === undefined ? skipToken : () => flashcardApi.getTotalDue(),
  });
}


export function useReviewQueue(setId: number) {
  const userId = useSession()?.userId;
  return useQuery({
    queryKey: flashcardKeys.review(userId, setId),
    queryFn: userId === undefined ? skipToken : () => loadReviewQueue(userId, setId),
    staleTime: Infinity,
    gcTime: 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
}