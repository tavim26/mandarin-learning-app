import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { SendHorizontal } from 'lucide-react';
import { Spinner } from '@/shared/components/Spinner';
import { Button } from '@/shared/ui/button';
import { Textarea } from '@/shared/ui/textarea';
import { MAX_MESSAGE_LENGTH } from '../model/limits';

interface MessageComposerProps {
  isSending: boolean;
  onSend: (content: string, restore: (content: string) => void) => void;
}

export function MessageComposer({ isSending, onSend }: MessageComposerProps) {
  const [draft, setDraft] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const wasSending = useRef(false);

  useEffect(() => {
    if (wasSending.current && !isSending) {
      textareaRef.current?.focus();
    }
    wasSending.current = isSending;
  }, [isSending]);

  const trimmed = draft.trim();
  const isTooLong = draft.length > MAX_MESSAGE_LENGTH;
  const canSend = trimmed.length > 0 && !isTooLong && !isSending;

  const submit = () => {
    if (!canSend) {
      return;
    }
    setDraft('');
    onSend(trimmed, (restored) => setDraft((current) => (current === '' ? restored : current)));
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      submit();
    }
  };

  return (
    <form
      className="space-y-1 border-t border-border p-3"
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <div className="flex items-end gap-2">
        <Textarea
          ref={textareaRef}
          value={draft}
          rows={1}
          disabled={isSending}
          aria-label="Message to the tutor"
          aria-invalid={isTooLong ? true : undefined}
          placeholder="Write a message…  (Enter to send, Shift+Enter for a new line)"
          className="max-h-40 min-h-10 resize-none"
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
        />
        <Button type="submit" size="icon-lg" disabled={!canSend} aria-label="Send message">
          {isSending ? <Spinner className="size-4 text-primary-foreground" label="Sending" /> : <SendHorizontal />}
        </Button>
      </div>
      {draft.length > MAX_MESSAGE_LENGTH * 0.8 && (
        <p className={isTooLong ? 'text-xs text-destructive' : 'text-xs text-muted-foreground'}>
          {draft.length} / {MAX_MESSAGE_LENGTH}
        </p>
      )}
    </form>
  );
}