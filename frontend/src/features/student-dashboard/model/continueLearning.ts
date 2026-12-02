import type { LessonProgress } from '@/features/progress';

const CONTINUE_LIMIT = 3;

/** The lessons the student touched last, newest first. The backend returns them ordered by lesson id. */
export function mostRecentLessons(records: readonly LessonProgress[], limit = CONTINUE_LIMIT): LessonProgress[] {
  return [...records]
    .sort((a, b) => (b.lastAccessedAt ?? '').localeCompare(a.lastAccessedAt ?? ''))
    .slice(0, limit);
}