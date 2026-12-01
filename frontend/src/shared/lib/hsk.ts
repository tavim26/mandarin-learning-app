const BADGE_STYLES: Record<number, string> = {
  1: 'bg-hsk-1/10 text-hsk-1',
  2: 'bg-hsk-2/10 text-hsk-2',
  3: 'bg-hsk-3/10 text-hsk-3',
  4: 'bg-hsk-4/10 text-hsk-4',
  5: 'bg-hsk-5/10 text-hsk-5',
  6: 'bg-hsk-6/10 text-hsk-6',
};
const BADGE_UNKNOWN = 'bg-hsk-unknown/10 text-hsk-unknown';

// Tinted background plus a colored underline, used to mark words inside a text.
const TOKEN_STYLES: Record<number, string> = {
  1: 'border-hsk-1 bg-hsk-1/10',
  2: 'border-hsk-2 bg-hsk-2/10',
  3: 'border-hsk-3 bg-hsk-3/10',
  4: 'border-hsk-4 bg-hsk-4/10',
  5: 'border-hsk-5 bg-hsk-5/10',
  6: 'border-hsk-6 bg-hsk-6/10',
};
const TOKEN_UNKNOWN = 'border-hsk-unknown bg-hsk-unknown/10';

export const HSK_LEVELS: readonly number[] = [1, 2, 3, 4, 5, 6];

export function hskBadgeStyle(level: number | null): string {
  return level === null ? BADGE_UNKNOWN : (BADGE_STYLES[level] ?? BADGE_UNKNOWN);
}

export function hskTokenStyle(level: number | null): string {
  return level === null ? TOKEN_UNKNOWN : (TOKEN_STYLES[level] ?? TOKEN_UNKNOWN);
}