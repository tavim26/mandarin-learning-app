import { apiClient } from '@/shared/api/client';
import type { AuthResponse, LoginRequest, RegisterRequest, RegisterResponse } from '../model/types';

async function login(request: LoginRequest): Promise<AuthResponse> {
  const response = await apiClient.post<AuthResponse>('/api/auth/login', request);
  return response.data;
}

async function register(request: RegisterRequest): Promise<RegisterResponse> {
  const response = await apiClient.post<RegisterResponse>('/api/auth/register', request);
  return response.data;
}

export const authApi = { login, register };