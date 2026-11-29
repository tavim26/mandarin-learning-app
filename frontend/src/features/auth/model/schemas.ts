import { z } from 'zod';

// These rules mirror StudentRegisterRequestDto so users get instant feedback.

/** BCrypt ignores everything after 72 bytes, so the backend rejects longer passwords. */
const MAX_PASSWORD_BYTES = 72;

export const loginSchema = z.object({
  email: z.email('Enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
});

export const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(1, 'Full name is required.')
      .max(100, 'Full name must not exceed 100 characters.'),
    email: z.email('Enter a valid email address.').max(255, 'Email must not exceed 255 characters.'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters.')
      .refine(
        (value) => new TextEncoder().encode(value).length <= MAX_PASSWORD_BYTES,
        'Password is too long.',
      ),
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ['confirmPassword'],
    error: 'Passwords do not match.',
  });

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;