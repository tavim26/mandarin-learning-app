import { Construction } from 'lucide-react';

export function PlaceholderPage({ title }: { title: string }) {
  return (
    <section className="animate-fade-in space-y-6">
      <h1 className="text-2xl font-bold md:text-3xl">{title}</h1>
      <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border py-16 text-center text-muted-foreground">
        <Construction className="size-8" aria-hidden />
        <p>This page is being rebuilt.</p>
      </div>
    </section>
  );
}