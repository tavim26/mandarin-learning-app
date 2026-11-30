// src/shared/components/ConfirmDialog.tsx
import { cn } from '@/shared/lib/utils';
import { Button } from '@/shared/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/shared/ui/dialog';
import { ErrorAlert } from './ErrorAlert';
import { Spinner } from './Spinner';

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel: string;
  isPending: boolean;
  error?: string;
  onConfirm: () => void;
  variant?: 'destructive' | 'default';
  pendingLabel?: string;
}

/** Confirmation for important actions. It cannot be dismissed while the request is running. */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  isPending,
  error,
  onConfirm,
  variant = 'destructive',
  pendingLabel,
}: ConfirmDialogProps) {
  const isDestructive = variant === 'destructive';

  return (
    <Dialog open={open} onOpenChange={(next) => !isPending && onOpenChange(next)}>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {error && <ErrorAlert message={error} />}
        <DialogFooter>
          <Button variant="outline" disabled={isPending} onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button variant={variant} disabled={isPending} onClick={onConfirm}>
            {isPending && (
              <Spinner
                className={cn('size-4', isDestructive ? 'text-destructive' : 'text-primary-foreground')}
                label={pendingLabel ?? (isDestructive ? 'Deleting' : 'Saving')}
              />
            )}
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}