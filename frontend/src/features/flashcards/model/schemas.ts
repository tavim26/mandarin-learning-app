import { z } from 'zod';
import type { SetPayload } from './types';

export const setSchema = z.object({
  title: z.string().trim().min(1, 'Title is required.').max(255, 'Title must not exceed 255 characters.'),
  description: z.string().trim().max(2000, 'Description must not exceed 2000 characters.'),
});

export const cardSchema = z.object({
  frontText: z
    .string()
    .trim()
    .min(1, 'The front side is required.')
    .max(2000, 'The front side must not exceed 2000 characters.'),
  backText: z
    .string()
    .trim()
    .min(1, 'The back side is required.')
    .max(2000, 'The back side must not exceed 2000 characters.'),
});

export type SetFormValues = z.infer<typeof setSchema>;
export type CardFormValues = z.infer<typeof cardSchema>;

export function toSetPayload(values: SetFormValues): SetPayload {
  return { title: values.title, description: values.description || undefined };
}