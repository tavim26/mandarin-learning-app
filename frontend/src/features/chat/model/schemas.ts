import { z } from 'zod';
import { MAX_INSTRUCTIONS_LENGTH, MAX_TITLE_LENGTH } from './limits';
import type { CreateSessionRequest } from './types';

export const newSessionSchema = z.object({
  title: z.string().trim().max(MAX_TITLE_LENGTH, `Title must not exceed ${MAX_TITLE_LENGTH} characters.`),
  customInstructions: z
    .string()
    .trim()
    .max(MAX_INSTRUCTIONS_LENGTH, `Instructions must not exceed ${MAX_INSTRUCTIONS_LENGTH} characters.`),
});

export type NewSessionValues = z.infer<typeof newSessionSchema>;

export function toCreateRequest(values: NewSessionValues): CreateSessionRequest {
  return {
    title: values.title || undefined,
    customInstructions: values.customInstructions || undefined,
  };
}

export const renameSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Title is required.')
    .max(MAX_TITLE_LENGTH, `Title must not exceed ${MAX_TITLE_LENGTH} characters.`),
});

export type RenameValues = z.infer<typeof renameSchema>;