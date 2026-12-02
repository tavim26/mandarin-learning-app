// src/features/teacher-content/model/materialForm.ts
import { z } from 'zod';
import { safeHttpUrl } from '@/shared/lib/url';
import type { MaterialInput, MaterialType } from './types';

export const MAX_FILE_BYTES = 50 * 1024 * 1024;
const MAX_URL_LENGTH = 1000;

/** Mirrors AllowedFileType: file extension -> material type. */
const EXTENSION_TYPES = new Map<string, MaterialType>([
  ['jpg', 'image'],
  ['jpeg', 'image'],
  ['png', 'image'],
  ['gif', 'image'],
  ['pdf', 'pdf'],
  ['doc', 'word'],
  ['docx', 'word'],
  ['mp3', 'audio'],
  ['wav', 'audio'],
  ['mp4', 'video'],
]);

export const FILE_ACCEPT = [...EXTENSION_TYPES.keys()].map((extension) => `.${extension}`).join(',');
export const ALLOWED_FILES_LABEL = 'JPG, PNG, GIF, PDF, DOC, DOCX, MP3, WAV, MP4';

export function detectMaterialType(fileName: string): MaterialType | null {
  const dot = fileName.lastIndexOf('.');
  if (dot < 0) {
    return null;
  }
  return EXTENSION_TYPES.get(fileName.slice(dot + 1).toLowerCase()) ?? null;
}

export function formatFileSize(bytes: number): string {
  const megabytes = bytes / (1024 * 1024);
  return megabytes >= 1 ? `${megabytes.toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

/** A title suggestion for a freshly chosen file: its name without the extension. */
export function titleFromFileName(fileName: string): string {
  return fileName.replace(/\.[^.]+$/, '').trim().slice(0, 255);
}

const materialObject = z.object({
  source: z.enum(['file', 'link']),
  title: z.string().trim().min(1, 'Title is required.').max(255, 'Title must not exceed 255 characters.'),
  url: z.string().trim().max(MAX_URL_LENGTH, `The link must not exceed ${MAX_URL_LENGTH} characters.`),
  file: z.custom<File | null>((value) => value === null || value instanceof File),
});

export type MaterialFormValues = z.infer<typeof materialObject>;

/** Only the field of the selected source is validated; the other one is ignored. */
export const materialSchema = materialObject.superRefine((values, ctx) => {
  if (values.source === 'link') {
    if (values.url.length === 0) {
      ctx.addIssue({ code: 'custom', path: ['url'], message: 'The link is required.' });
    } else if (/\s/.test(values.url) || safeHttpUrl(values.url) === null) {
      ctx.addIssue({
        code: 'custom',
        path: ['url'],
        message: 'Enter an absolute http or https link, without spaces.',
      });
    }
    return;
  }

  const { file } = values;
  if (file === null) {
    ctx.addIssue({ code: 'custom', path: ['file'], message: 'Choose a file to upload.' });
  } else if (detectMaterialType(file.name) === null) {
    ctx.addIssue({ code: 'custom', path: ['file'], message: `This file type is not allowed. Allowed: ${ALLOWED_FILES_LABEL}.` });
  } else if (file.size === 0) {
    ctx.addIssue({ code: 'custom', path: ['file'], message: 'The file is empty.' });
  } else if (file.size > MAX_FILE_BYTES) {
    ctx.addIssue({ code: 'custom', path: ['file'], message: 'The file exceeds the maximum size of 50 MB.' });
  }
});

export const materialDefaults: MaterialFormValues = { source: 'file', title: '', url: '', file: null };

export function toMaterialInput(lessonId: number, values: MaterialFormValues): MaterialInput {
  if (values.source === 'file' && values.file !== null) {
    return { kind: 'file', lessonId, title: values.title, file: values.file };
  }
  return { kind: 'link', lessonId, title: values.title, url: values.url };
}