// src/shared/lib/blanks.ts

export const BLANK_PATTERN = /_{2,}|＿+|（\s*）|\(\s*\)/;

export function countBlanks(prompt: string): number {
  return prompt.split(BLANK_PATTERN).length - 1;
}