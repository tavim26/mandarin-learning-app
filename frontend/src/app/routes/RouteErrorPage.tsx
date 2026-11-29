import { isRouteErrorResponse, Link, useRouteError } from 'react-router';
import { Button } from '@/shared/ui/button';

function describe(error: unknown): string | undefined {
  if (isRouteErrorResponse(error)) {
    return `${error.status} ${error.statusText}`;
  }
  return error instanceof Error ? error.message : undefined;
}


export function RouteErrorPage() {
  const error = useRouteError();
  const detail = describe(error);

  return (
    <section role="alert" className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-2xl font-bold">Something went wrong</h1>
      <p className="max-w-md text-sm text-muted-foreground">
        This page could not be displayed. Try reloading it, or go back to the home page.
      </p>
      {import.meta.env.DEV && detail && (
        <pre className="max-w-xl overflow-x-auto rounded-lg bg-muted p-3 text-left text-xs">{detail}</pre>
      )}
      <div className="flex gap-2">
        <Button variant="outline" onClick={() => window.location.reload()}>
          Reload
        </Button>
        <Button asChild>
          <Link to="/">Home</Link>
        </Button>
      </div>
    </section>
  );
}