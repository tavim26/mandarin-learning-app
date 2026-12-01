import { Bot } from 'lucide-react';
import { chineseLang } from '@/shared/lib/chinese';
import { formatDateTime } from '@/shared/lib/format';
import { cn } from '@/shared/lib/utils';
import type { Sender } from '../model/types';

interface MessageBubbleProps {
  sender: Sender;
  content: string;
  createdAt?: string;
  pending?: boolean;
}

export function MessageBubble({ sender, content, createdAt, pending = false }: MessageBubbleProps) {
  const isStudent = sender === 'STUDENT';

  return (
    <div className={cn('flex items-end gap-2', isStudent && 'flex-row-reverse')}>
      {!isStudent && (
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <Bot className="size-4" aria-hidden />
        </span>
      )}
      <div className={cn('flex max-w-[85%] flex-col gap-1 md:max-w-[75%]', isStudent && 'items-end')}>
        <p
          lang={chineseLang(content)}
          className={cn(
            'rounded-2xl px-4 py-2.5 text-sm leading-relaxed break-words whitespace-pre-wrap',
            isStudent ? 'rounded-br-sm bg-primary text-primary-foreground' : 'rounded-bl-sm bg-muted',
            pending && 'opacity-70',
          )}
        >
          <span className="sr-only">{isStudent ? 'You: ' : 'Tutor: '}</span>
          {content}
        </p>
        {createdAt && (
          <time dateTime={createdAt} className="px-1 text-xs text-muted-foreground">
            {formatDateTime(createdAt)}
          </time>
        )}
      </div>
    </div>
  );
}