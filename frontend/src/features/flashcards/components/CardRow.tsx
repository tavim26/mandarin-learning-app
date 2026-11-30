import { Pencil, Trash2 } from 'lucide-react';
import { SpeakButton } from '@/shared/components/SpeakButton';
import { chineseLang, containsChinese } from '@/shared/lib/chinese';
import { Button } from '@/shared/ui/button';
import type { Flashcard } from '../model/types';

interface CardRowProps {
  card: Flashcard;
  onEdit: () => void;
  onDelete: () => void;
}

export function CardRow({ card, onEdit, onDelete }: CardRowProps) {
  const spokenText = [card.frontText, card.backText].find(containsChinese);

  return (
    <li className="flex items-center gap-3 px-4 py-3">
      <div className="grid min-w-0 flex-1 gap-1 sm:grid-cols-2 sm:gap-4">
        <p lang={chineseLang(card.frontText)} className="line-clamp-3 font-display text-lg font-semibold break-words">
          {card.frontText}
        </p>
        <p lang={chineseLang(card.backText)} className="line-clamp-3 text-muted-foreground break-words">
          {card.backText}
        </p>
      </div>
      <div className="flex shrink-0 items-center">
        {spokenText && <SpeakButton text={spokenText} />}
        <Button variant="ghost" size="icon-sm" aria-label="Edit card" onClick={onEdit}>
          <Pencil />
        </Button>
        <Button variant="ghost" size="icon-sm" aria-label="Delete card" onClick={onDelete}>
          <Trash2 />
        </Button>
      </div>
    </li>
  );
}