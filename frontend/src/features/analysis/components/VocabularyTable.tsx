import { Plus } from 'lucide-react';
import { HskBadge } from '@/shared/components/HskBadge';
import { Button } from '@/shared/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table';
import type { VocabularyEntry } from '../model/tokens';
import type { AnalysisToken } from '../model/types';

interface VocabularyTableProps {
  entries: readonly VocabularyEntry[];
  added: ReadonlySet<string>;
  onAdd: (token: AnalysisToken) => void;
}

export function VocabularyTable({ entries, added, onAdd }: VocabularyTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead>Word</TableHead>
          <TableHead>Pinyin</TableHead>
          <TableHead>Meaning</TableHead>
          <TableHead>HSK</TableHead>
          <TableHead className="text-right">Count</TableHead>
          <TableHead>
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {entries.map(({ token, count }) => (
          <TableRow key={token.hanzi}>
            <TableCell lang="zh-Hans" className="text-lg">
              {token.hanzi}
            </TableCell>
            <TableCell>{token.pinyin}</TableCell>
            <TableCell>{token.translation ?? '–'}</TableCell>
            <TableCell>
              <HskBadge level={token.hskLevel} emptyLabel="Not in HSK" />
            </TableCell>
            <TableCell className="text-right tabular-nums">{count}</TableCell>
            <TableCell className="text-right">
              <Button
                variant="ghost"
                size="icon-sm"
                disabled={added.has(token.hanzi)}
                aria-label={
                  added.has(token.hanzi) ? `${token.hanzi} was added to flashcards` : `Add ${token.hanzi} to flashcards`
                }
                onClick={() => onAdd(token)}
              >
                <Plus />
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}