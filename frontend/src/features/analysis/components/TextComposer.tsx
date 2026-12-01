import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useAnalyzeText } from '../api/mutations';
import { useTextPreview } from '../api/queries';
import { ErrorAlert } from '@/shared/components/ErrorAlert';
import { Spinner } from '@/shared/components/Spinner';
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue';
import { chineseLang, containsChinese } from '@/shared/lib/chinese';
import { formatNumber } from '@/shared/lib/format';
import { Button } from '@/shared/ui/button';
import { Textarea } from '@/shared/ui/textarea';
import { MAX_TEXT_LENGTH } from '../model/limits';
import { analysisPaths } from '../model/paths';
import type { TranslationLanguage } from '../model/types';
import { HskLegend, TokenFlow } from './TokenFlow';

const PREVIEW_DELAY_MS = 500;

export function TextComposer({ language }: { language: TranslationLanguage }) {
  const navigate = useNavigate();
  const [text, setText] = useState('');
  const debouncedText = useDebouncedValue(text, PREVIEW_DELAY_MS);
  const preview = useTextPreview(debouncedText);
  const analyze = useAnalyzeText();

  const hasChinese = containsChinese(debouncedText);
  const canSubmit = text.trim() !== '' && !analyze.isPending;

  const submit = () => {
    if (!canSubmit) {
      return;
    }
    analyze.mutate(
      { rawText: text, translationLanguage: language },
      { onSuccess: (analysis) => void navigate(analysisPaths.detail(analysis.id)) },
    );
  };

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          lang={chineseLang(text)}
          rows={5}
          maxLength={MAX_TEXT_LENGTH}
          disabled={analyze.isPending}
          placeholder="Paste or type Chinese text, for example 我今天去学校。"
          aria-label="Chinese text"
        />
        <p className="text-right text-xs text-muted-foreground tabular-nums">
          {formatNumber(text.length)} / {formatNumber(MAX_TEXT_LENGTH)}
        </p>
      </div>

      {hasChinese && preview.data && (
        <div className="space-y-3 rounded-lg border border-border p-3">
          <p className="text-xs font-medium text-muted-foreground">Live preview</p>
          <TokenFlow tokens={preview.data} />
          <HskLegend />
        </div>
      )}
      {hasChinese && preview.isError && (
        <p className="text-xs text-muted-foreground">Preview unavailable: {preview.error.message}</p>
      )}

      {analyze.isError && <ErrorAlert message={analyze.error.message} />}

      <Button onClick={submit} disabled={!canSubmit}>
        {analyze.isPending && <Spinner className="size-4 text-primary-foreground" label="Analyzing" />}
        Analyze
      </Button>
    </div>
  );
}