// src/features/teacher-content/model/paths.ts
export const teacherPaths = {
  dashboard: '/teacher/dashboard',
  unit: (unitId: number) => `/teacher/dashboard/units/${unitId}`,
  lesson: (lessonId: number) => `/teacher/dashboard/lessons/${lessonId}`,
} as const;