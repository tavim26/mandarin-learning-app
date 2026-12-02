import { useReducer } from 'react';
import { X } from 'lucide-react';
import { Link } from 'react-router';
import type { Lesson } from '@/features/content';
import { Button } from '@/shared/ui/button';
import { INITIAL_PLAYER_STATE, playerReducer } from '../model/player';
import { ExerciseStep } from './ExerciseStep';
import { LessonSummary } from './LessonSummary';

interface LessonPlayerProps {
  lesson: Lesson;
  exitTo: string;
  onRestart: () => void;
}

export function LessonPlayer({ lesson, exitTo, onRestart }: LessonPlayerProps) {
  const [state, dispatch] = useReducer(playerReducer, INITIAL_PLAYER_STATE);
  const { exercises } = lesson;
  const current = exercises.at(state.index);

  if (!current) {
    return (
      <LessonSummary
        lesson={lesson}
        total={exercises.length}
        solvedCount={state.solved.length}
        exitTo={exitTo}
        onRestart={onRestart}
      />
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <Button asChild variant="ghost" size="icon">
          {/* Every graded attempt is already saved, so leaving mid-lesson loses nothing. */}
          <Link to={exitTo} aria-label="Leave practice">
            <X />
          </Link>
        </Button>
        <div className="flex-1 space-y-1">
          <div
            role="progressbar"
            aria-label="Lesson progress"
            aria-valuemin={0}
            aria-valuemax={exercises.length}
            aria-valuenow={state.index}
            className="h-2 overflow-hidden rounded-full bg-muted"
          >
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-500 motion-reduce:transition-none"
              style={{ width: `${(state.index / exercises.length) * 100}%` }}
            />
          </div>
          <p className="text-center text-xs text-muted-foreground">
            {state.index + 1} / {exercises.length}
          </p>
        </div>
      </div>

      <ExerciseStep
        key={`${current.id}:${state.attempt}`}
        exercise={current}
        checked={state.checked}
        isLast={state.index === exercises.length - 1}
        onChecked={(attempt) => dispatch({ type: 'checked', attempt })}
        onRetry={() => dispatch({ type: 'retry' })}
        onNext={() => dispatch({ type: 'next' })}
      />
    </div>
  );
}