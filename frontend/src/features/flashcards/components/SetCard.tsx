import { EllipsisVertical, Pencil, Play, Trash2 } from 'lucide-react';
import { Link } from 'react-router';
import { pluralize } from '@/shared/lib/format';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/shared/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu';
import { flashcardPaths } from '../model/paths';
import type { FlashcardSet } from '../model/types';

interface SetCardProps {
  set: FlashcardSet;
  dueCount: number | undefined;
  onEdit: () => void;
  onDelete: () => void;
}

export function SetCard({ set, dueCount, onEdit, onDelete }: SetCardProps) {
  const hasCards = set.cardCount > 0;
  const canStudy = hasCards && dueCount !== 0;

  return (
    <Card className="relative transition-shadow hover:shadow-card-hover">
      <CardHeader>
        <CardTitle className="font-display">
          {/* The link stretches over the whole card; the controls below sit above it (z-10). */}
          <Link
            to={flashcardPaths.set(set.id)}
            className="outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-3 focus-visible:after:ring-ring/50"
          >
            {set.title}
          </Link>
        </CardTitle>
        {set.description && <CardDescription className="line-clamp-2">{set.description}</CardDescription>}
        <CardAction>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-sm" className="relative z-10" aria-label={`Actions for ${set.title}`}>
                <EllipsisVertical />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={onEdit}>
                <Pencil aria-hidden />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem variant="destructive" onSelect={onDelete}>
                <Trash2 aria-hidden />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </CardAction>
      </CardHeader>

      <CardContent className="flex items-center gap-2 text-xs text-muted-foreground">
        <span>{pluralize(set.cardCount, 'card')}</span>
        {dueCount !== undefined && dueCount > 0 && <Badge variant="destructive">{dueCount} due</Badge>}
      </CardContent>

      <CardFooter>
        {canStudy ? (
          <Button asChild size="sm" className="relative z-10">
            <Link to={flashcardPaths.review(set.id)}>
              <Play aria-hidden />
              {dueCount === undefined ? 'Study' : `Study ${dueCount} due`}
            </Link>
          </Button>
        ) : (
          <Button size="sm" variant="secondary" disabled>
            {hasCards ? 'All caught up' : 'No cards yet'}
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}