import { Link } from 'react-router';
import { Button } from '@/shared/ui/button';

interface ErrorStateProps {
  message: string;
  title?: string;
  onRetry?: () => void;
  back?: { to: string; label: string };
}

/** Full-section error for a page whose main data failed to load. */
export function ErrorState({ message, title = 'Something went wrong', onRetry, back }: ErrorStateProps) {
  return (
    <section role="alert" className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-center">
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="max-w-md text-sm text-muted-foreground">{message}</p>
      <div className="flex gap-2">
        {onRetry && (
          <Button variant="outline" onClick={onRetry}>
            Try again
          </Button>
        )}
        {back && (
          <Button asChild>
            <Link to={back.to}>{back.label}</Link>
          </Button>
        )}
      </div>
    </section>
  );
}