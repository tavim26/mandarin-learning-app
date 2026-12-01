import { MessageCircle, Plus } from 'lucide-react';
import { useNavigate } from 'react-router';
import { toLoadable } from '@/shared/api/loadable';
import { EmptyState } from '@/shared/components/EmptyState';
import { LoadableContent } from '@/shared/components/LoadableContent';
import { useDialogTarget } from '@/shared/hooks/useDialogTarget';
import { Button } from '@/shared/ui/button';
import { useChatSessions } from '../api/queries';
import { chatPaths } from '../model/paths';
import { NewSessionDialog } from './NewSessionDialog';
import { SessionListItem } from './SessionListItem';

interface SessionSidebarProps {
  activeSessionId: number | null;
}

export function SessionSidebar({ activeSessionId }: SessionSidebarProps) {
  const sessions = useChatSessions();
  const newSession = useDialogTarget<null>();
  const navigate = useNavigate();

  return (
    <div className="flex h-full min-h-0 flex-col rounded-xl border border-border bg-card">
      <div className="flex items-center justify-between gap-2 border-b border-border p-3">
        <h2 className="font-display text-base font-semibold">Conversations</h2>
        <Button size="sm" onClick={() => newSession.openFor()}>
          <Plus />
          New
        </Button>
      </div>

      <nav aria-label="Conversations" className="min-h-0 flex-1 overflow-y-auto p-2">
        <LoadableContent state={toLoadable(sessions)} compact>
          {(list) =>
            list.length === 0 ? (
              <EmptyState
                icon={MessageCircle}
                title="No conversations yet"
                description="Start one to practise with your AI tutor."
              />
            ) : (
              <ul className="space-y-1">
                {list.map((session) => (
                  <li key={session.id}>
                    <SessionListItem session={session} isActive={session.id === activeSessionId} />
                  </li>
                ))}
              </ul>
            )
          }
        </LoadableContent>
      </nav>

      <NewSessionDialog
        open={newSession.isOpen}
        onOpenChange={newSession.onOpenChange}
        onCreated={(session) => void navigate(chatPaths.session(session.id))}
      />
    </div>
  );
}