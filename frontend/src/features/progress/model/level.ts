
export const XP_PER_LEVEL = 100;

export interface LevelProgress {
  xpIntoLevel: number;
  xpToNextLevel: number;
}

export function levelProgress(xpTotal: number): LevelProgress {
  const xpIntoLevel = xpTotal % XP_PER_LEVEL;
  return { xpIntoLevel, xpToNextLevel: XP_PER_LEVEL - xpIntoLevel };
}