import type { TranslationLanguage } from './types';

export const LANGUAGE_LABELS: Record<TranslationLanguage, string> = {
  en: 'English',
  ro: 'Romanian',
  de: 'German',
  es: 'Spanish',
  fr: 'French',
};

export const TRANSLATION_LANGUAGES = Object.keys(LANGUAGE_LABELS) as TranslationLanguage[];

export const DEFAULT_LANGUAGE: TranslationLanguage = 'en';

export function isTranslationLanguage(value: string): value is TranslationLanguage {
  return Object.hasOwn(LANGUAGE_LABELS, value);
}

export function languageLabel(code: string): string {
  return isTranslationLanguage(code) ? LANGUAGE_LABELS[code] : code;
}