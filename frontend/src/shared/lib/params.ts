/** Parses a numeric route param. Returns null for anything that is not a positive integer. */
export function parseIdParam(value: string | undefined): number | null {
  if (value === undefined || !/^[1-9]\d{0,14}$/.test(value)) {
    return null;
  }
  return Number(value);
}