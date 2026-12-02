// Every analysis route lives under /student/analysis so the sidebar link stays active on all of them.
export const analysisPaths = {
  root: '/student/analysis',
  detail: (analysisId: number) => `/student/analysis/${analysisId}`,
} as const;