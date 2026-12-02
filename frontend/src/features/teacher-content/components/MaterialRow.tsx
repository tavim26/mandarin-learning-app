// src/features/teacher-content/components/MaterialRow.tsx
import {
  ExternalLink,
  FileText,
  Image as ImageIcon,
  Music,
  Trash2,
  Video,
  type LucideIcon,
} from 'lucide-react';
import type { LessonMaterial } from '@/features/content';
import { safeHttpUrl } from '@/shared/lib/url';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Card, CardContent } from '@/shared/ui/card';

const TYPE_META = new Map<string, { label: string; icon: LucideIcon }>([
  ['pdf', { label: 'PDF', icon: FileText }],
  ['word', { label: 'Word', icon: FileText }],
  ['image', { label: 'Image', icon: ImageIcon }],
  ['audio', { label: 'Audio', icon: Music }],
  ['video', { label: 'Video', icon: Video }],
  ['link', { label: 'Link', icon: ExternalLink }],
]);

const FALLBACK_META = { label: 'File', icon: FileText };

interface MaterialRowProps {
  material: LessonMaterial;
  onDelete: () => void;
}

export function MaterialRow({ material, onDelete }: MaterialRowProps) {
  const { label, icon: Icon } = TYPE_META.get(material.type) ?? FALLBACK_META;
  const href = safeHttpUrl(material.url);
  const host = material.type === 'link' && href !== null ? new URL(href).hostname : null;

  return (
    <Card>
      <CardContent className="flex items-center gap-3">
        <Icon className="size-5 shrink-0 text-muted-foreground" aria-hidden />

        <div className="min-w-0 flex-1 space-y-0.5">
          <p className="font-medium break-words">{material.title}</p>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">{label}</Badge>
            {host && <span className="truncate text-xs text-muted-foreground">{host}</span>}
          </div>
        </div>

        {href !== null && (
          <Button asChild variant="ghost" size="icon-sm">
            <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`Open ${material.title}`}>
              <ExternalLink />
            </a>
          </Button>
        )}
        <Button variant="ghost" size="icon-sm" aria-label={`Delete ${material.title}`} onClick={onDelete}>
          <Trash2 />
        </Button>
      </CardContent>
    </Card>
  );
}