// src/features/profile/model/schemas.ts
import { z } from 'zod';
import { passwordSchema } from '@/shared/lib/validation';


export const nicknameSchema = z
  .string()
  .trim()
  .min(2, 'Nickname must be at least 2 characters.')
  .max(50, 'Nickname must not exceed 50 characters.');

export const titleSchema = z
  .string()
  .trim()
  .min(2, 'Title must be at least 2 characters.')
  .max(100, 'Title must not exceed 100 characters.');

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required.'),
    newPassword: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    path: ['confirmPassword'],
    error: 'Passwords do not match.',
  })
  .refine((values) => values.newPassword !== values.currentPassword, {
    path: ['newPassword'],
    error: 'Choose a password different from the current one.',
  });

export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;