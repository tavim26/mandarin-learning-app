import { ArrowLeft, CircleStop, Pencil, Trash2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import { ConfirmDialog } from '@/shared/components/ConfirmDialog';
import { useDialogTarget } from '@/shared/hooks/useDialogTarget';
import { formatDateTime } from '@/shared/lib/format';
import { Button } from '@/shared/ui/button';
import { useDeleteSession, useEndSession } from '../api/mutations';
import { chatPaths } from '../model/paths';
import { isEnded, type ChatSession } from '../model/types';
import { RenameSessionDialog } from './RenameSessionDialog';

export function ConversationHeader({ session }: { session: ChatSession }) {
  const navigate = useNavigate();
  const rename = useDialogTarget<ChatSession>();
  const end = useDialogTarget<null>();
  const remove = useDialogTarget<null>();
  const endSession = useEndSession();
  const deleteSession = useDeleteSession();
  const ended = isEnded(session);

  return (
    <header className="flex items-center gap-2 border-b border-border px-3 py-2.5">
      <Button asChild variant="ghost" size="icon" className="md:hidden">
        <Link to={chatPaths.root} aria-label="Back to conversations">
          <ArrowLeft />
        </Link>
      </Button>

      <div className="min-w-0 flex-1">
        <h1 className="truncate text-base font-semibold">{session.title ?? 'New conversation'}</h1>
        <p className="truncate text-xs text-muted-foreground" title={session.customInstructions ?? undefined}>
          Started {formatDateTime(session.startedAt)}
          {session.customInstructions && ` · ${session.customInstructions}`}
        </p>
      </div>

      <Button variant="ghost" size="icon" aria-label="Rename conversation" onClick={() => rename.openFor(session)}>
        <Pencil />
      </Button>
      {!ended && (
        <Button variant="ghost" size="icon" aria-label="End conversation" onClick={() => end.openFor()}>
          <CircleStop />
        </Button>
      )}
      <Button variant="ghost" size="icon" aria-label="Delete conversation" onClick={() => remove.openFor()}>
        <Trash2 />
      </Button>

      <RenameSessionDialog open={rename.isOpen} onOpenChange={rename.onOpenChange} session={rename.target} />

      <ConfirmDialog
        open={end.isOpen}
        onOpenChange={end.onOpenChange}
        variant="default"
        title="End this conversation?"
        description="You will still be able to read it, but you will not be able to send new messages."
        confirmLabel="End conversation"
        pendingLabel="Ending"
        isPending={endSession.isPending}
        {...(endSession.isError && { error: endSession.error.message })}
        onConfirm={() => endSession.mutate(session.id, { onSuccess: () => end.onOpenChange(false) })}
      />

      <ConfirmDialog
        open={remove.isOpen}
        onOpenChange={remove.onOpenChange}
        title="Delete this conversation?"
        description="The conversation and all its messages will be permanently deleted."
        confirmLabel="Delete"
        isPending={deleteSession.isPending}
        {...(deleteSession.isError && { error: deleteSession.error.message })}
        onConfirm={() =>
          deleteSession.mutate(session.id, {
            onSuccess: () => {
              remove.onOpenChange(false);
              void navigate(chatPaths.root, { replace: true });
            },
          })
        }
      />
    </header>
  );
}