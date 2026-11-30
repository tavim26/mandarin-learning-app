import { ExternalLink, FileText } from 'lucide-react';
import type { LessonMaterial } from '@/features/content';
import { Button } from '@/shared/ui/button';

function safeUrl(value: string): string | null {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
  } catch {
    return null;
  }
}

function MaterialItem({ material }: { material: LessonMaterial }) {
  const href = safeUrl(material.url);
  if (href === null) {
    return null;
  }

  switch (material.type) {
    case 'image':
      return (
        <figure className="space-y-2">
          <img
            src={href}
            alt={material.title}
            loading="lazy"
            className="max-h-96 rounded-lg border border-border object-contain"
          />
          <figcaption className="text-sm text-muted-foreground">{material.title}</figcaption>
        </figure>
      );
    case 'audio':
      return (
        <div className="space-y-2">
          <p className="text-sm font-medium">{material.title}</p>
          <audio controls preload="none" src={href} className="w-full" />
        </div>
      );
    case 'video':
      return (
        <div className="space-y-2">
          <p className="text-sm font-medium">{material.title}</p>
          <video controls preload="metadata" src={href} className="max-h-96 w-full rounded-lg bg-black" />
        </div>
      );
    default: {
      // pdf, word and external links open in a new tab.
      const Icon = material.type === 'link' ? ExternalLink : FileText;
      return (
        <Button asChild variant="outline">
          <a href={href} target="_blank" rel="noopener noreferrer">
            <Icon aria-hidden />
            {material.title}
          </a>
        </Button>
      );
    }
  }
}

export function MaterialList({ materials }: { materials: readonly LessonMaterial[] }) {
  return (
    <ul className="space-y-4">
      {materials.map((material) => (
        <li key={material.id}>
          <MaterialItem material={material} />
        </li>
      ))}
    </ul>
  );
}