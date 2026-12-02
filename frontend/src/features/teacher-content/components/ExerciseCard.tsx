// src/features/teacher-content/components/ExerciseCard.tsx
import { Check, EllipsisVertical, Pencil, Trash2 } from 'lucide-react';
import { chineseLang } from '@/shared/lib/chinese';
import { cn } from '@/shared/lib/utils';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Card, CardContent } from '@/shared/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu';
import { EXERCISE_TYPE_META } from '../model/exerciseTypes';
import type { AuthoredExercise } from '../model/types';

interface ExerciseCardProps {
  exercise: AuthoredExercise;
  position: number;
  onEdit: () => void;
  onDelete: () => void;
}

export function ExerciseCard({ exercise, position, onEdit, onDelete }: ExerciseCardProps) {
  const { label, icon: Icon } = EXERCISE_TYPE_META[exercise.type];

  return (
    <Card>
      <CardContent className="flex items-start gap-4">
        <span
          aria-hidden
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted font-display text-sm font-semibold"
        >
          {position}
        </span>

        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">
              <Icon aria-hidden />
              {label}
            </Badge>
            {exercise.difficulty !== null && (
              <span className="text-xs text-muted-foreground">Difficulty {exercise.difficulty} of 5</span>
            )}
          </div>

          <p lang={chineseLang(exercise.prompt)} className="font-medium break-words">
            {exercise.prompt}
          </p>

          <AnswerSummary exercise={exercise} />
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-sm" aria-label={`Actions for exercise ${position}`}>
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

function AnswerSummary({ exercise }: { exercise: AuthoredExercise }) {
  switch (exercise.type) {
    case 'MULTIPLE_CHOICE':
      return (
        <ul className="space-y-1 text-sm">
          {exercise.contentData.options.map((option, index) => {
            const isCorrect = index === exercise.contentData.correctIndex;
            return (
              <li
                key={index}
                lang={chineseLang(option)}
                className={cn('flex items-center gap-2', isCorrect ? 'font-medium' : 'text-muted-foreground')}
              >
                {isCorrect ? (
                  <Check className="size-4 shrink-0 text-primary" aria-label="Correct answer" />
                ) : (
                  <span className="size-4 shrink-0" aria-hidden />
                )}
                {option}
              </li>
            );
          })}
        </ul>
      );
    case 'TRANSLATION':
      return (
        <p className="text-sm text-muted-foreground">
          Accepted: {exercise.contentData.acceptedAnswers.join(' · ')}
        </p>
      );
    case 'FILL_BLANK':
      return (
        <p lang={chineseLang(exercise.contentData.correctAnswers.join(''))} className="text-sm text-muted-foreground">
          Answers: {exercise.contentData.correctAnswers.join(' · ')}
        </p>
      );
    case 'MATCHING':
      return (
        <ul className="space-y-0.5 text-sm text-muted-foreground">
          {exercise.contentData.pairs.map((pair, index) => (
            <li key={index}>
              {pair.left} → {pair.right}
            </li>
          ))}
        </ul>
      );
    case 'ORDERING':
      return (
        <p lang={chineseLang(exercise.contentData.correctOrder.join(''))} className="text-sm text-muted-foreground">
          Order: {exercise.contentData.correctOrder.join(' ')}
        </p>
      );
  }
}