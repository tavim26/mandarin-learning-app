import { useCallback, useEffect, useReducer, useRef } from 'react';
import { X } from 'lucide-react';
import { Link } from 'react-router';
import { ErrorAlert } from '@/shared/components/ErrorAlert';
import { Button } from '@/shared/ui/button';
import { useSubmitReview } from '../api/mutations';
import { flashcardPaths } from '../model/paths';
import { MAX_CARDS_PER_SESSION, RATING_OPTIONS, type RatingChoice, type RatingKey, type ReviewItem } from '../model/review';
import { QualityButtons } from './QualityButtons';
import { ReviewCard } from './ReviewCard';
import { SessionSummary } from './SessionSummary';

interface SessionState {
  index: number;
  isFlipped: boolean;
  ratings: readonly RatingKey[];
}

type SessionAction = { type: 'flip' } | { type: 'rated'; rating: RatingKey };

function reducer(state: SessionState, action: SessionAction): SessionState {
  switch (action.type) {
    case 'flip':
      return { ...state, isFlipped: !state.isFlipped };
    case 'rated':
      return { index: state.index + 1, isFlipped: false, ratings: [...state.ratings, action.rating] };
  }
}

const INITIAL_STATE: SessionState = { index: 0, isFlipped: false, ratings: [] };

interface ReviewSessionProps {
  setId: number;
  items: readonly ReviewItem[];
  isLoadingMore: boolean;
  onContinue: () => void;
}

export function ReviewSession({ setId, items, isLoadingMore, onContinue }: ReviewSessionProps) {
  const [state, dispatch] = useReducer(reducer, INITIAL_STATE);
  const { mutate, isPending, isError, error } = useSubmitReview();
  const flipRef = useRef<HTMLButtonElement>(null);
  const current = items.at(state.index);

  useEffect(() => {
    flipRef.current?.focus();
  }, [state.index]);

  const rate = useCallback(
    (option: RatingChoice) => {
      if (!current || !state.isFlipped || isPending) {
        return;
      }
      mutate(
        { flashcardId: current.card.id, quality: option.quality },
        { onSuccess: () => dispatch({ type: 'rated', rating: option.key }) },
      );
    },
    [current, state.isFlipped, isPending, mutate],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }
      const option = RATING_OPTIONS.find((candidate) => candidate.shortcut === event.key);
      if (option) {
        rate(option);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [rate]);

  if (!current) {
    return (
      <SessionSummary
        setId={setId}
        ratings={state.ratings}
        hasMore={items.length >= MAX_CARDS_PER_SESSION}
        isLoadingMore={isLoadingMore}
        onContinue={onContinue}
      />
    );
  }

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div className="flex items-center gap-3">
        <Button asChild variant="ghost" size="icon">
          <Link to={flashcardPaths.set(setId)} aria-label="End session">
            <X />
          </Link>
        </Button>
        <div className="flex-1 space-y-1">
          <div
            role="progressbar"
            aria-label="Session progress"
            aria-valuemin={0}
            aria-valuemax={items.length}
            aria-valuenow={state.index}
            className="h-2 overflow-hidden rounded-full bg-muted"
          >
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-500 motion-reduce:transition-none"
              style={{ width: `${(state.index / items.length) * 100}%` }}
            />
          </div>
          <p className="text-center text-xs text-muted-foreground">
            {state.index + 1} / {items.length}
          </p>
        </div>
      </div>

      {isError && <ErrorAlert message={`Your answer was not saved: ${error.message} Try again.`} />}

      <ReviewCard
        card={current.card}
        stage={current.stage}
        isFlipped={state.isFlipped}
        onFlip={() => dispatch({ type: 'flip' })}
        flipRef={flipRef}
      />

      {state.isFlipped && <QualityButtons disabled={isPending} onRate={rate} />}
    </div>
  );
}