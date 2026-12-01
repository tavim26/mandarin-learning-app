import { useLayoutEffect, useRef } from 'react';
import { MessageCircle } from 'lucide-react';
import { Spinner } from '@/shared/components/Spinner';
import { Button } from '@/shared/ui/button';
import type { ChatMessage } from '../model/types';
import { MessageBubble } from './MessageBubble';
import { TypingIndicator } from './TypingIndicator';

interface MessageListProps {
  messages: ChatMessage[];
  pendingContent: string | null;
  hasEarlier: boolean;
  isLoadingEarlier: boolean;
  onLoadEarlier: () => void;
}

export function MessageList({ messages, pendingContent, hasEarlier, isLoadingEarlier, onLoadEarlier }: MessageListProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const anchorHeight = useRef<number | null>(null);

  const firstId = messages[0]?.id;
  const lastId = messages.at(-1)?.id;
  const isWaiting = pendingContent !== null;

  useLayoutEffect(() => {
    const element = containerRef.current;
    if (element) {
      element.scrollTop = element.scrollHeight;
    }
  }, [lastId, isWaiting]);

  useLayoutEffect(() => {
    const element = containerRef.current;
    if (element && anchorHeight.current !== null) {
      element.scrollTop += element.scrollHeight - anchorHeight.current;
      anchorHeight.current = null;
    }
  }, [firstId]);

  const loadEarlier = () => {
    anchorHeight.current = containerRef.current?.scrollHeight ?? null;
    onLoadEarlier();
  };

  const isEmpty = messages.length === 0 && !isWaiting;

  return (
    <div
      ref={containerRef}
      role="log"
      aria-live="polite"
      aria-label="Conversation"
      className="flex-1 space-y-4 overflow-y-auto px-4 py-4"
    >
      {hasEarlier && (
        <div className="flex justify-center">
          <Button variant="outline" size="sm" disabled={isLoadingEarlier} onClick={loadEarlier}>
            {isLoadingEarlier && <Spinner className="size-3.5" label="Loading earlier messages" />}
            Load earlier messages
          </Button>
        </div>
      )}

      {isEmpty && (
        <div className="flex h-full flex-col items-center justify-center gap-2 text-center text-muted-foreground">
          <MessageCircle className="size-8" aria-hidden />
          <p className="text-sm">
            Say hello to your tutor — in English or in Chinese. <span lang="zh-Hans">你好！</span>
          </p>
        </div>
      )}

      {messages.map((message) => (
        <MessageBubble
          key={message.id}
          sender={message.sender}
          content={message.content}
          createdAt={message.createdAt}
        />
      ))}

      {pendingContent !== null && (
        <>
          <MessageBubble sender="STUDENT" content={pendingContent} pending />
          <TypingIndicator />
        </>
      )}
    </div>
  );
}