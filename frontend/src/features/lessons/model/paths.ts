// Every lessons route lives under /student/lessons so the sidebar link stays active on all of them.
export const lessonPaths = {
  list: '/student/lessons',
  unit: (unitId: number) => `/student/lessons/units/${unitId}`,
  lesson: (lessonId: number) => `/student/lessons/${lessonId}`,
} as const;