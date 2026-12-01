import { useState } from 'react';
import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card';
import { DEFAULT_LANGUAGE } from '../model/languages';
import type { TranslationLanguage } from '../model/types';
import { ImageComposer } from './ImageComposer';
import { LanguageSelect } from './LanguageSelect';
import { TextComposer } from './TextComposer';

type Mode = 'text' | 'image';

export function NewAnalysisCard() {
  const [mode, setMode] = useState<Mode>('text');
  const [language, setLanguage] = useState<TranslationLanguage>(DEFAULT_LANGUAGE);

  return (
    <Card>
      <CardHeader>
        <CardTitle role="heading" aria-level={2} className="font-display text-base">
          New analysis
        </CardTitle>
        <CardDescription>Paste Chinese text or upload a photo of it. Every word gets pinyin, a meaning and its HSK level.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div role="group" aria-label="Input type" className="flex gap-2">
            <Button
              size="sm"
              variant={mode === 'text' ? 'default' : 'outline'}
              aria-pressed={mode === 'text'}
              onClick={() => setMode('text')}
            >
              Text
            </Button>
            <Button
              size="sm"
              variant={mode === 'image' ? 'default' : 'outline'}
              aria-pressed={mode === 'image'}
              onClick={() => setMode('image')}
            >
              Image
            </Button>
          </div>
          <LanguageSelect value={language} onChange={setLanguage} />
        </div>

        <div hidden={mode !== 'text'}>
          <TextComposer language={language} />
        </div>
        <div hidden={mode !== 'image'}>
          <ImageComposer language={language} />
        </div>
      </CardContent>
    </Card>
  );
}