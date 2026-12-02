// src/shared/lib/validation.ts
import { z } from 'zod';

// These rules mirror the Bean Validation constraints in user-service

/** BCrypt ignores everything after 72 bytes, so the backend rejects longer passwords. */
const MAX_PASSWORD_BYTES = 72;

export const fullNameSchema = z
  .string()
  .trim()
  .min(1, 'Full name is required.')
  .max(100, 'Full name must not exceed 100 characters.');

export const emailSchema = z.email('Enter a valid email address.').max(255, 'Email must not exceed 255 characters.');

export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters.')
  .refine((value) => new TextEncoder().encode(value).length <= MAX_PASSWORD_BYTES, 'Password is too long.');