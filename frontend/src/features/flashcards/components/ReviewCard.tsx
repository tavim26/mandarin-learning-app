import type { Ref } from 'react';
import { SpeakButton } from '@/shared/components/SpeakButton';
import { chineseLang } from '@/shared/lib/chinese';
import { cn } from '@/shared/lib/utils';
import type { CardStage, Flashcard } from '../model/types';
import { StageBadge } from './StageBadge';

interface ReviewCardProps {
  card: Flashcard;
  stage: CardStage;
  isFlipped: boolean;
  onFlip: () => void;
  flipRef: Ref<HTMLButtonElement>;
}

const FACE =
  'absolute inset-0 flex items-center justify-center overflow-y-auto rounded-2xl border-2 p-8 shadow-card backface-hidden';

export function ReviewCard({ card, stage, isFlipped, onFlip, flipRef }: ReviewCardProps) {
  const visibleText = isFlipped ? card.backText : card.frontText;

  return (
    <div className="space-y-3">
      <div className="flex h-8 items-center justify-between">
        <StageBadge stage={stage} />
        <SpeakButton text={visibleText} />
      </div>

      <button
        ref={flipRef}
        type="button"
        onClick={onFlip}
        className="relative block h-72 w-full rounded-2xl outline-none perspective-distant focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <span
          className={cn(
            'relative block h-full w-full transition-transform duration-500 transform-3d motion-reduce:transition-none',
            isFlipped && 'rotate-y-180',
          )}
        >
          <span aria-hidden={isFlipped} className={cn(FACE, 'border-border bg-card')}>
            <span lang={chineseLang(card.frontText)} className="font-display text-4xl font-bold break-words">
              {card.frontText}
            </span>
          </span>
          <span aria-hidden={!isFlipped} className={cn(FACE, 'rotate-y-180 border-primary/30 bg-accent')}>
            <span lang={chineseLang(card.backText)} className="font-display text-3xl font-semibold break-words">
              {card.backText}
            </span>
          </span>
        </span>
        <span className="sr-only">{isFlipped ? 'Press to show the front' : 'Press to reveal the answer'}</span>
      </button>

      <p className="text-center text-xs text-muted-foreground" aria-hidden>
        {isFlipped ? 'Rate how well you remembered it' : 'Click the card or press Space to reveal'}
      </p>
    </div>
  );
}