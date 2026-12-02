import type { ExerciseAttempt } from '@/features/progress';

export interface PlayerState {
  index: number;
  attempt: number;
  checked: ExerciseAttempt | null;
  solved: readonly number[];
}

export type PlayerAction = { type: 'checked'; attempt: ExerciseAttempt } | { type: 'retry' } | { type: 'next' };

export const INITIAL_PLAYER_STATE: PlayerState = { index: 0, attempt: 0, checked: null, solved: [] };

export function playerReducer(state: PlayerState, action: PlayerAction): PlayerState {
  switch (action.type) {
    case 'checked': {
      const { exerciseId, isCorrect } = action.attempt;
      const solved = isCorrect && !state.solved.includes(exerciseId) ? [...state.solved, exerciseId] : state.solved;
      return { ...state, checked: action.attempt, solved };
    }
    case 'retry':
      return { ...state, attempt: state.attempt + 1, checked: null };
    case 'next':
      return { ...state, index: state.index + 1, attempt: 0, checked: null };
  }
}