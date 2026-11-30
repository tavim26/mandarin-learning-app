// src/features/profile/components/ProfileCard.tsx
import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card';

interface ProfileCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  children: ReactNode;
}

export function ProfileCard({ icon: Icon, title, description, children }: ProfileCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle role="heading" aria-level={2} className="flex items-center gap-2 font-display text-base">
          <Icon className="size-4 text-muted-foreground" aria-hidden />
          {title}
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}