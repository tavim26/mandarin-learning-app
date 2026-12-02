import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useSession } from '@/features/auth';
import type { CardPayload, CreateCardRequest, SetPayload } from '../model/types';
import { flashcardApi } from './flashcardApi';
import { flashcardKeys } from './queryKeys';

function useInvalidation() {
  const queryClient = useQueryClient();
  const userId = useSession()?.userId;
  const invalidate = (queryKey: readonly unknown[]) => queryClient.invalidateQueries({ queryKey });

  return {
    sets: () => invalidate(flashcardKeys.list(userId)),
    set: (setId: number) => invalidate(flashcardKeys.set(userId, setId)),
    stats: () => invalidate(flashcardKeys.allStats(userId)),
    due: () => invalidate(flashcardKeys.due(userId)),
  };
}

function useCardCountInvalidation() {
  const invalidation = useInvalidation();
  return (setId: number) =>
    Promise.all([invalidation.sets(), invalidation.set(setId), invalidation.stats(), invalidation.due()]);
}

export function useCreateSet() {
  const invalidation = useInvalidation();
  return useMutation({
    mutationFn: (payload: SetPayload) => flashcardApi.createSet(payload),
    onSuccess: () => invalidation.sets(),
  });
}

export function useUpdateSet() {
  const invalidation = useInvalidation();
  return useMutation({
    mutationFn: ({ setId, payload }: { setId: number; payload: SetPayload }) =>
      flashcardApi.updateSet(setId, payload),
    onSuccess: (_updated, { setId }) => Promise.all([invalidation.sets(), invalidation.set(setId)]),
  });
}

export function useDeleteSet() {
  const invalidation = useInvalidation();
  return useMutation({
    mutationFn: (setId: number) => flashcardApi.deleteSet(setId),
    onSuccess: () => Promise.all([invalidation.sets(), invalidation.due()]),
  });
}

export function useCreateCard() {
  const invalidation = useCardCountInvalidation();
  return useMutation({
    mutationFn: (request: CreateCardRequest) => flashcardApi.createCard(request),
    onSuccess: (_card, { setId }) => invalidation(setId),
  });
}

export function useUpdateCard() {
  const invalidation = useInvalidation();
  return useMutation({
    mutationFn: ({ flashcardId, payload }: { setId: number; flashcardId: number; payload: CardPayload }) =>
      flashcardApi.updateCard(flashcardId, payload),
    onSuccess: (_card, { setId }) => invalidation.set(setId),
  });
}

export function useDeleteCard() {
  const invalidation = useCardCountInvalidation();
  return useMutation({
    mutationFn: ({ flashcardId }: { setId: number; flashcardId: number }) => flashcardApi.deleteCard(flashcardId),
    onSuccess: (_void, { setId }) => invalidation(setId),
  });
}

export function useSubmitReview() {
  const invalidation = useInvalidation();
  return useMutation({
    mutationFn: flashcardApi.submitReview,
    onSuccess: () => Promise.all([invalidation.stats(), invalidation.due()]),
  });
}