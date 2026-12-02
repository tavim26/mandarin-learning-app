// src/features/admin-overview/components/OverviewCard.tsx
import type { ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import { Button } from '@/shared/ui/button';
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';

interface OverviewCardProps {
  title: string;
  /** A link to the page that has the full picture. */
  action?: { to: string; label: string };
  children: ReactNode;
}

export function OverviewCard({ title, action, children }: OverviewCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle role="heading" aria-level={2} className="font-display text-base">
          {title}
        </CardTitle>
        {action && (
          <CardAction>
            <Button asChild variant="ghost" size="sm">
              <Link to={action.to}>
                {action.label}
                <ArrowRight aria-hidden />
              </Link>
            </Button>
          </CardAction>
        )}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}