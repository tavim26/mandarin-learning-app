// src/features/teacher-content/components/TeacherLessonRow.tsx
import { EllipsisVertical, Pencil, Trash2 } from 'lucide-react';
import { Link } from 'react-router';
import type { LessonSummary } from '@/features/content';
import { Button } from '@/shared/ui/button';
import { Card, CardContent } from '@/shared/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu';
import { teacherPaths } from '../model/paths';

interface TeacherLessonRowProps {
  lesson: LessonSummary;
  onEdit: () => void;
  onDelete: () => void;
}

export function TeacherLessonRow({ lesson, onEdit, onDelete }: TeacherLessonRowProps) {
  return (
    <Card className="relative transition-shadow hover:shadow-card-hover">
      <CardContent className="flex items-center gap-4">
        <span
          aria-hidden
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted font-display text-sm font-semibold"
        >
          {lesson.orderIndex ?? '-'}
        </span>

        <div className="min-w-0 flex-1 space-y-1">
          <h2 className="font-display font-semibold break-words">
            <Link
              to={teacherPaths.lesson(lesson.id)}
              className="outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-3 focus-visible:after:ring-ring/50"
            >
              {lesson.title}
            </Link>
          </h2>
          {lesson.description && <p className="line-clamp-2 text-sm text-muted-foreground">{lesson.description}</p>}
          <p className="text-xs text-muted-foreground">+{lesson.xpReward ?? 0} XP</p>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-sm" className="relative z-10" aria-label={`Actions for ${lesson.title}`}>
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
      </CardContent>
    </Card>
  );
}