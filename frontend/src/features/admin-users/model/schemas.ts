// src/features/admin-users/model/schemas.ts
import { z } from 'zod';
import { emailSchema, fullNameSchema, passwordSchema } from '@/shared/lib/validation';
import type { ManagedRole, ManagedUser, UserChanges } from './types';

export const createUserSchema = z.object({
  fullName: fullNameSchema,
  email: emailSchema,
  password: passwordSchema,
  role: z.enum(['STUDENT', 'TEACHER']),
});

export const resetPasswordSchema = z.object({
  newPassword: passwordSchema,
});


const PROFILE_RULES: Record<ManagedRole, { label: string; min: number; max: number }> = {
  STUDENT: { label: 'nickname', min: 2, max: 50 },
  TEACHER: { label: 'title', min: 2, max: 100 },
};

/**
 * The profile field depends on the role, so the schema is built per user.
 * The backend has no way to clear a nickname or title, so once set it cannot be emptied.
 */
export function editUserSchema(role: ManagedRole, hasProfile: boolean) {
  const { label, min, max } = PROFILE_RULES[role];

  return z.object({
    fullName: fullNameSchema,
    email: emailSchema,
    profile: z
      .string()
      .trim()
      .refine((value) => value.length > 0 || !hasProfile, `The ${label} cannot be removed once it is set.`)
      .refine(
        (value) => value.length === 0 || (value.length >= min && value.length <= max),
        `The ${label} must be between ${min} and ${max} characters.`,
      ),
  });
}

export type CreateUserFormValues = z.infer<typeof createUserSchema>;
export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;
export type EditUserFormValues = z.infer<ReturnType<typeof editUserSchema>>;


export function diffUser(user: ManagedUser, values: EditUserFormValues): UserChanges {
  const changes: UserChanges = {};

  if (values.fullName !== user.fullName) {
    changes.fullName = values.fullName;
  }
  if (values.email.toLowerCase() !== user.email.toLowerCase()) {
    changes.email = values.email;
  }
  if (values.profile !== '' && values.profile !== (user.profile ?? '')) {
    changes.profile = values.profile;
  }

  return changes;
}