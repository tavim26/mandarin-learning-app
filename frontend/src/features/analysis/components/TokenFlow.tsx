import { HSK_LEVELS, hskTokenStyle } from '@/shared/lib/hsk';
import { cn } from '@/shared/lib/utils';
import { isWordToken } from '../model/tokens';
import type { AnalysisToken } from '../model/types';

interface TokenFlowProps {
  tokens: readonly AnalysisToken[];
  selected?: number | null;
  onSelect?: (token: AnalysisToken) => void;
}

function TokenFace({ token }: { token: AnalysisToken }) {
  return (
    <>
      <span className="text-xs text-muted-foreground">{token.pinyin}</span>
      <span lang="zh-Hans" className={cn('rounded-md border-b-2 px-1 text-2xl', hskTokenStyle(token.hskLevel))}>
        {token.hanzi}
      </span>
    </>
  );
}

export function TokenFlow({ tokens, selected = null, onSelect }: TokenFlowProps) {
  return (
    <div role="group" aria-label="Analyzed text" className="flex flex-wrap items-end gap-x-1.5 gap-y-4">
      {tokens.map((token) => {
        if (!isWordToken(token)) {
          return (
            <span key={token.positionIndex} lang="zh-Hans" className="pb-1 text-2xl">
              {token.hanzi}
            </span>
          );
        }
        if (!onSelect) {
          return (
            <span key={token.positionIndex} className="flex flex-col items-center leading-tight">
              <TokenFace token={token} />
            </span>
          );
        }
        const isSelected = selected === token.positionIndex;
        return (
          <button
            key={token.positionIndex}
            type="button"
            aria-pressed={isSelected}
            aria-label={`${token.hanzi}, ${token.pinyin ?? ''}`}
            onClick={() => onSelect(token)}
            className={cn(
              'flex flex-col items-center rounded-lg px-1 py-0.5 leading-tight outline-none transition-colors',
              'hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50',
              isSelected && 'bg-accent ring-1 ring-primary',
            )}
          >
            <TokenFace token={token} />
          </button>
        );
      })}
    </div>
  );
}

export function HskLegend() {
  return (
    <ul aria-label="HSK level colors" className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
      {HSK_LEVELS.map((level) => (
        <li key={level} className="flex items-center gap-1.5">
          <span aria-hidden className={cn('size-3 rounded-sm border-b-2', hskTokenStyle(level))} />
          HSK {level}
        </li>
      ))}
      <li className="flex items-center gap-1.5">
        <span aria-hidden className={cn('size-3 rounded-sm border-b-2', hskTokenStyle(null))} />
        Not in HSK
      </li>
    </ul>
  );
}