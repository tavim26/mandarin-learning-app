import type { ReactNode } from 'react';
import { BrandMark } from '@/shared/components/BrandMark';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/shared/ui/card';

interface AuthCardProps {
  title: string;
  description: string;
  footer: ReactNode;
  children: ReactNode;
}

export function AuthCard({ title, description, footer, children }: AuthCardProps) {
  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm animate-fade-in space-y-8">
        <div className="space-y-2 text-center">
          <h1 className="text-5xl">
            <BrandMark />
          </h1>
          <p className="text-sm text-muted-foreground">Mandarin Learning Platform</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="font-display text-xl">{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">{children}</CardContent>
          <CardFooter className="justify-center text-sm text-muted-foreground">{footer}</CardFooter>
        </Card>
      </div>
    </main>
  );
}