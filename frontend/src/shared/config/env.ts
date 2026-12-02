/** Typed access to build-time configuration. Read import.meta.env only here. */
export const env = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? '',
} as const;