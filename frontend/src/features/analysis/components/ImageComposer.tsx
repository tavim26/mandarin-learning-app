import { useState, type ChangeEvent } from 'react';
import { X } from 'lucide-react';
import { useNavigate } from 'react-router';
import { ErrorAlert } from '@/shared/components/ErrorAlert';
import { Spinner } from '@/shared/components/Spinner';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { useAnalyzeImage } from '../api/mutations';
import { ACCEPTED_IMAGE_TYPES, validateImage } from '../model/limits';
import { analysisPaths } from '../model/paths';
import type { TranslationLanguage } from '../model/types';

function formatSize(bytes: number): string {
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ImageComposer({ language }: { language: TranslationLanguage }) {
  const navigate = useNavigate();
  const analyze = useAnalyzeImage();
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [inputKey, setInputKey] = useState(0);

  const select = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0] ?? null;
    const error = selected === null ? null : validateImage(selected);
    setFileError(error);
    setFile(error === null ? selected : null);
  };

  const clear = () => {
    setFile(null);
    setFileError(null);
    setInputKey((key) => key + 1);
  };

  const submit = () => {
    if (!file || analyze.isPending) {
      return;
    }
    analyze.mutate(
      { image: file, translationLanguage: language },
      { onSuccess: (analysis) => void navigate(analysisPaths.detail(analysis.id)) },
    );
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Input
          key={inputKey}
          type="file"
          accept={ACCEPTED_IMAGE_TYPES.join(',')}
          aria-label="Image with Chinese text"
          disabled={analyze.isPending}
          onChange={select}
        />
        <p className="text-xs text-muted-foreground">PNG, JPEG, WEBP or BMP, up to 5 MB. A clear, well-lit photo works best.</p>
      </div>

      {fileError && <ErrorAlert message={fileError} />}

      {file && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2 text-sm">
          <span className="min-w-0 truncate">
            {file.name} <span className="text-muted-foreground">· {formatSize(file.size)}</span>
          </span>
          <Button variant="ghost" size="icon-sm" aria-label="Remove image" disabled={analyze.isPending} onClick={clear}>
            <X />
          </Button>
        </div>
      )}

      {analyze.isPending && (
        <p role="status" className="text-sm text-muted-foreground">
          Recognizing text. The first image can take up to a minute while the model loads.
        </p>
      )}
      {analyze.isError && <ErrorAlert message={analyze.error.message} />}

      <Button onClick={submit} disabled={!file || analyze.isPending}>
        {analyze.isPending && <Spinner className="size-4 text-primary-foreground" label="Analyzing image" />}
        Analyze image
      </Button>
    </div>
  );
}