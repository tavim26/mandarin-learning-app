import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';
import { isTranslationLanguage, LANGUAGE_LABELS, TRANSLATION_LANGUAGES } from '../model/languages';
import type { TranslationLanguage } from '../model/types';

interface LanguageSelectProps {
  value: TranslationLanguage;
  onChange: (language: TranslationLanguage) => void;
  disabled?: boolean;
}

export function LanguageSelect({ value, onChange, disabled }: LanguageSelectProps) {
  return (
    <Select
      value={value}
      disabled={disabled}
      onValueChange={(next) => isTranslationLanguage(next) && onChange(next)}
    >
      <SelectTrigger aria-label="Translate into" className="w-full sm:w-44">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {TRANSLATION_LANGUAGES.map((code) => (
          <SelectItem key={code} value={code}>
            {LANGUAGE_LABELS[code]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}