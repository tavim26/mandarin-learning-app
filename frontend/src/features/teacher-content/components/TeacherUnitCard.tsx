// src/features/teacher-content/components/TeacherUnitCard.tsx
import { EllipsisVertical, Pencil, Trash2 } from 'lucide-react';
import { Link } from 'react-router';
import type { CourseUnit } from '@/features/content';
import { HskBadge } from '@/shared/components/HskBadge';
import { Button } from '@/shared/ui/button';
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu';
import { teacherPaths } from '../model/paths';

interface TeacherUnitCardProps {
  unit: CourseUnit;
  onEdit: () => void;
  onDelete: () => void;
}

export function TeacherUnitCard({ unit, onEdit, onDelete }: TeacherUnitCardProps) {
  return (
    <Card className="relative transition-shadow hover:shadow-card-hover">
      <CardHeader>
        <CardTitle className="font-display">
          {/* The link stretches over the whole card; the menu below sits above it (z-10). */}
          <Link
            to={teacherPaths.unit(unit.id)}
            className="outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-3 focus-visible:after:ring-ring/50"
          >
            {unit.title}
          </Link>
        </CardTitle>
        {unit.description && <CardDescription className="line-clamp-2">{unit.description}</CardDescription>}
        <CardAction>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-sm" className="relative z-10" aria-label={`Actions for ${unit.title}`}>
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
        <HskBadge level={unit.hskLevel} />
        <span>Position {unit.orderIndex ?? '-'}</span>
      </CardContent>
    </Card>
  );
}