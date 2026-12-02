// src/features/teacher-content/components/MaterialFormDialog.tsx
import { useId, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { ErrorAlert } from '@/shared/components/ErrorAlert';
import { FormField } from '@/shared/components/FormField';
import { Meter } from '@/shared/components/Meter';
import { Spinner } from '@/shared/components/Spinner';
import { Button } from '@/shared/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/shared/ui/dialog';
import { Input } from '@/shared/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';
import { useAddMaterial } from '../api/mutations';
import {
  ALLOWED_FILES_LABEL,
  detectMaterialType,
  FILE_ACCEPT,
  formatFileSize,
  materialDefaults,
  materialSchema,
  titleFromFileName,
  toMaterialInput,
  type MaterialFormValues,
} from '../model/materialForm';

interface MaterialFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lessonId: number;
}

export function MaterialFormDialog({ open, onOpenChange, lessonId }: MaterialFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        {/* Mounted only while open, so the form (and the remembered upload) starts fresh every time. */}
        <MaterialForm lessonId={lessonId} onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

function MaterialForm({ lessonId, onDone }: { lessonId: number; onDone: () => void }) {
  const formId = useId();
  const addMaterial = useAddMaterial();
  const [progress, setProgress] = useState(0);

  const {
    register,
    handleSubmit,
    control,
    getValues,
    setValue,
    formState: { errors },
  } = useForm<MaterialFormValues>({
    resolver: zodResolver(materialSchema),
    defaultValues: materialDefaults,
  });

  const source = useWatch({ control, name: 'source' });
  const file = useWatch({ control, name: 'file' });
  const detectedType = file ? detectMaterialType(file.name) : null;

  const onSubmit = (values: MaterialFormValues) => {
    setProgress(0);
    addMaterial.mutate(
      { input: toMaterialInput(lessonId, values), onProgress: setProgress },
      { onSuccess: onDone },
    );
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>Add material</DialogTitle>
        <DialogDescription>
          Attach a file or a link that helps students with this lesson. Students see it as soon as it is added.
        </DialogDescription>
      </DialogHeader>

      {addMaterial.isError && <ErrorAlert message={addMaterial.error.message} />}

      <form id={formId} noValidate autoComplete="off" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <FormField id="material-source" label="Source" error={errors.source?.message}>
          <Controller
            control={control}
            name="source"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="material-source" className="w-full" onBlur={field.onBlur}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="file">Upload a file</SelectItem>
                  <SelectItem value="link">Web link</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
        </FormField>

        {source === 'file' ? (
          <div className="space-y-1.5">
            <FormField id="material-file" label="File" error={errors.file?.message}>
              <Controller
                control={control}
                name="file"
                render={({ field }) => (
                  <Input
                    id="material-file"
                    type="file"
                    accept={FILE_ACCEPT}
                    onBlur={field.onBlur}
                    aria-invalid={errors.file ? true : undefined}
                    aria-describedby={errors.file ? 'material-file-error' : undefined}
                    onChange={(event) => {
                      const selected = event.target.files?.[0] ?? null;
                      field.onChange(selected);
                      // Suggest a title from the file name, but never overwrite one the teacher typed.
                      if (selected && getValues('title').trim() === '') {
                        setValue('title', titleFromFileName(selected.name));
                      }
                    }}
                  />
                )}
              />
            </FormField>
            <p className="text-xs text-muted-foreground">
              {file && detectedType
                ? `Will be added as ${detectedType} · ${formatFileSize(file.size)}`
                : `Allowed: ${ALLOWED_FILES_LABEL}. Up to 50 MB.`}
            </p>
          </div>
        ) : (
          <FormField id="material-url" label="Link" error={errors.url?.message}>
            <Input
              id="material-url"
              type="url"
              inputMode="url"
              placeholder="https://"
              aria-invalid={errors.url ? true : undefined}
              aria-describedby={errors.url ? 'material-url-error' : undefined}
              {...register('url')}
            />
          </FormField>
        )}

        <FormField id="material-title" label="Title" error={errors.title?.message}>
          <Input
            id="material-title"
            autoComplete="off"
            aria-invalid={errors.title ? true : undefined}
            aria-describedby={errors.title ? 'material-title-error' : undefined}
            {...register('title')}
          />
        </FormField>

        {addMaterial.isPending && source === 'file' && (
          <div className="space-y-1.5">
            <Meter value={progress} max={100} label="Upload progress" />
            <p role="status" className="text-xs text-muted-foreground">
              {progress < 100 ? `Uploading… ${progress}%` : 'Finishing…'}
            </p>
          </div>
        )}
      </form>

      <DialogFooter>
        <Button type="button" variant="outline" disabled={addMaterial.isPending} onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" form={formId} disabled={addMaterial.isPending}>
          {addMaterial.isPending && <Spinner className="size-4 text-primary-foreground" label="Adding" />}
          Add material
        </Button>
      </DialogFooter>
    </>
  );
}