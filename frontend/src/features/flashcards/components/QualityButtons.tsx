import { cn } from '@/shared/lib/utils';
import { RATING_OPTIONS, type RatingChoice, type RatingKey } from '../model/review';

const STYLES: Record<RatingKey, string> = {
  again: 'border-sm2-due/40 bg-sm2-due/10 text-sm2-due hover:bg-sm2-due/20',
  hard: 'border-sm2-learning/40 bg-sm2-learning/10 text-sm2-learning hover:bg-sm2-learning/20',
  good: 'border-primary/40 bg-primary/10 text-primary hover:bg-primary/20',
  easy: 'border-sm2-mature/40 bg-sm2-mature/10 text-sm2-mature hover:bg-sm2-mature/20',
};

interface QualityButtonsProps {
  disabled: boolean;
  onRate: (option: RatingChoice) => void;
}

export function QualityButtons({ disabled, onRate }: QualityButtonsProps) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {RATING_OPTIONS.map((option) => (
        <button
          key={option.key}
          type="button"
          disabled={disabled}
          aria-keyshortcuts={option.shortcut}
          onClick={() => onRate(option)}
          className={cn(
            'flex flex-col items-center gap-0.5 rounded-lg border-2 px-2 py-3 transition-colors disabled:cursor-not-allowed disabled:opacity-50',
            STYLES[option.key],
          )}
        >
          <span className="text-sm font-bold">{option.label}</span>
          <span className="text-center text-[10px] leading-tight opacity-80">{option.hint}</span>
          <kbd aria-hidden className="mt-1 rounded border border-current/30 px-1 text-[10px] opacity-70">
            {option.shortcut}
          </kbd>
        </button>
      ))}
    </div>
  );
}