// src/features/teacher-content/components/UnitStatsTable.tsx
import { Link } from 'react-router';
import { HskBadge } from '@/shared/components/HskBadge';
import { formatNumber } from '@/shared/lib/format';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table';
import { teacherPaths } from '../model/paths';
import type { UnitStats } from '../model/types';

export function UnitStatsTable({ units }: { units: readonly UnitStats[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle role="heading" aria-level={2} className="font-display text-base">
          Units
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Unit</TableHead>
              <TableHead>Level</TableHead>
              <TableHead className="text-right">Lessons</TableHead>
              <TableHead className="text-right">Exercises</TableHead>
              <TableHead className="text-right">XP available</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {units.map((unit) => (
              <TableRow key={unit.unitId}>
                <TableCell className="font-medium">
                  <Link to={teacherPaths.unit(unit.unitId)} className="hover:underline">
                    {unit.title}
                  </Link>
                </TableCell>
                <TableCell>
                  <HskBadge level={unit.hskLevel} />
                </TableCell>
                <TableCell className="text-right tabular-nums">{formatNumber(unit.lessonCount)}</TableCell>
                <TableCell className="text-right tabular-nums">{formatNumber(unit.exerciseCount)}</TableCell>
                <TableCell className="text-right tabular-nums">{formatNumber(unit.totalXp)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}