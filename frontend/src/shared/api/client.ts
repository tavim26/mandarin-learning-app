import axios from 'axios';
import { env } from '@/shared/config/env';
import { toApiError } from './apiError';

interface AuthBridge {
  getToken: () => string | null;
  onUnauthorized: () => void;
}

let authBridge: AuthBridge = {
  getToken: () => null,
  onUnauthorized: () => undefined,
};

export function connectAuth(bridge: AuthBridge): void {
  authBridge = bridge;
}

// No default Content-Type: axios picks application/json for objects
// and multipart/form-data (with the boundary) for FormData uploads.
export const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 30_000,
});

apiClient.interceptors.request.use((config) => {
  const token = authBridge.getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    const apiError = toApiError(error);
    if (apiError.status === 401) {
      authBridge.onUnauthorized();
    }
    return Promise.reject(apiError);
  },
);