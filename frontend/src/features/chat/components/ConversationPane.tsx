import { Lock } from 'lucide-react';
import { toLoadable, type Loadable } from '@/shared/api/loadable';
import { ErrorAlert } from '@/shared/components/ErrorAlert';
import { ErrorState } from '@/shared/components/ErrorState';
import { LoadableContent } from '@/shared/components/LoadableContent';
import { useSendMessage, SendFailedError } from '../api/mutations';
import { useChatMessages, useChatSession } from '../api/queries';
import { chatPaths } from '../model/paths';
import { isEnded, type ChatMessage } from '../model/types';
import { ConversationHeader } from './ConversationHeader';
import { MessageComposer } from './MessageComposer';
import { MessageList } from './MessageList';

export function ConversationPane({ sessionId }: { sessionId: number }) {
  const sessionQuery = useChatSession(sessionId);

  return (
    <LoadableContent state={toLoadable(sessionQuery)} errorTitle="Could not load your conversations">
      {(session) =>
        session === null ? (
          <ErrorState
            title="Conversation not found"
            message="It may have been deleted, or it does not belong to your account."
            back={{ to: chatPaths.root, label: 'Back to conversations' }}
          />
        ) : (
          <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-xl border border-border bg-card">
            <ConversationHeader session={session} />
            <Messages sessionId={sessionId} ended={isEnded(session)} />
          </div>
        )
      }
    </LoadableContent>
  );
}

function Messages({ sessionId, ended }: { sessionId: number; ended: boolean }) {
  const messages = useChatMessages(sessionId);
  const send = useSendMessage(sessionId);

  const state: Loadable<ChatMessage[]> =
    messages.data !== undefined
      ? { status: 'success', data: messages.data }
      : messages.error
        ? { status: 'error', error: messages.error, retry: () => void messages.refetch() }
        : { status: 'pending' };

  const handleSend = (content: string, restore: (content: string) => void) => {
    send.mutate(content, {
      onError: (error) => {
        // Only give the text back when the server did not keep it, otherwise a retry would duplicate it.
        if (error instanceof SendFailedError && !error.persisted) {
          restore(content);
        }
      },
    });
  };

  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col">
        <LoadableContent state={state} compact>
          {(list) => (
            <MessageList
              messages={list}
              pendingContent={send.isPending ? send.variables : null}
              hasEarlier={messages.hasPreviousPage}
              isLoadingEarlier={messages.isFetchingPreviousPage}
              onLoadEarlier={() => void messages.fetchPreviousPage()}
            />
          )}
        </LoadableContent>
      </div>

      {send.isError && (
        <div className="px-3 pb-2">
          <ErrorAlert
            message={
              send.error instanceof SendFailedError && send.error.persisted
                ? `${send.error.message} Your message was saved, so check the conversation before sending it again.`
                : send.error.message
            }
          />
        </div>
      )}

      {ended ? (
        <div className="flex items-center justify-center gap-2 border-t border-border bg-muted/50 px-4 py-3 text-sm text-muted-foreground">
          <Lock className="size-4" aria-hidden />
          This conversation has ended. Start a new one to keep practising.
        </div>
      ) : (
        <MessageComposer isSending={send.isPending} onSend={handleSend} />
      )}
    </>
  );
}