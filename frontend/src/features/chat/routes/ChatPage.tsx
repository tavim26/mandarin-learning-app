import { MessageCircle } from 'lucide-react';
import { Navigate, useParams } from 'react-router';
import { EmptyState } from '@/shared/components/EmptyState';
import { cn } from '@/shared/lib/utils';
import { ConversationPane } from '../components/ConversationPane';
import { SessionSidebar } from '../components/SessionSidebar';
import { chatPaths } from '../model/paths';

function parseSessionId(raw: string): number | null {
  return /^\d+$/.test(raw) && Number.isSafeInteger(Number(raw)) ? Number(raw) : null;
}

export function ChatPage() {
  const { sessionId: rawId } = useParams();
  const sessionId = rawId === undefined ? null : parseSessionId(rawId);

  if (rawId !== undefined && sessionId === null) {
    return <Navigate to={chatPaths.root} replace />;
  }

 
  return (
    <div className="grid h-[calc(100dvh-6.5rem)] animate-fade-in gap-4 md:grid-cols-[18rem_minmax(0,1fr)]">
      <aside className={cn('min-h-0', sessionId !== null && 'hidden md:block')}>
        <SessionSidebar activeSessionId={sessionId} />
      </aside>
      <section className={cn('min-h-0', sessionId === null && 'hidden md:block')}>
        {sessionId === null ? (
          <EmptyState
            icon={MessageCircle}
            title="Your AI tutor"
            description="Pick a conversation on the left, or start a new one to practise Chinese."
          />
        ) : (
          <ConversationPane key={sessionId} sessionId={sessionId} />
        )}
      </section>
    </div>
  );
}