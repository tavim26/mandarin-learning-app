export type Role = 'STUDENT' | 'TEACHER' | 'ADMIN';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  fullName: string;
}

/** Mirrors AuthResponseDto from user-service. */
export interface AuthResponse {
  token: string;
  userId: number;
  role: Role;
  fullName: string;
}

/** Mirrors RegisterResponseDto from user-service. */
export interface RegisterResponse {
  userId: number;
  role: Role;
  fullName: string;
}

export interface Session {
  token: string;
  userId: number;
  role: Role;
  fullName: string;
  /** Epoch milliseconds, read from the JWT `exp` claim. */
  expiresAt: number;
}