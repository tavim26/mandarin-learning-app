import { Link } from 'react-router';
import { cn } from '@/shared/lib/utils';
import { chatPaths } from '../model/paths';
import { isEnded, type ChatSession } from '../model/types';

interface SessionListItemProps {
  session: ChatSession;
  isActive: boolean;
}

export function SessionListItem({ session, isActive }: SessionListItemProps) {
  return (
    <Link
      to={chatPaths.session(session.id)}
      aria-current={isActive ? 'page' : undefined}
      className={cn(
        'block rounded-lg px-3 py-2.5 transition-colors',
        isActive ? 'bg-primary/10' : 'hover:bg-muted',
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className={cn('truncate text-sm font-medium', isActive && 'text-primary')}>
          {session.title ?? 'New conversation'}
        </span>
        {isEnded(session) && (
          <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[0.65rem] text-muted-foreground">Ended</span>
        )}
      </div>
      <p className="mt-0.5 truncate text-xs text-muted-foreground">
        {session.lastMessagePreview ?? 'No messages yet'}
      </p>
    </Link>
  );
}