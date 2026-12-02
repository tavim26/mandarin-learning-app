import { Button } from '@/shared/ui/button';

interface LevelFilterProps {
  levels: readonly number[];
  value: number | null;
  onChange: (level: number | null) => void;
}

export function LevelFilter({ levels, value, onChange }: LevelFilterProps) {
  return (
    <div role="group" aria-label="Filter by HSK level" className="flex flex-wrap gap-2">
      <Button
        size="sm"
        variant={value === null ? 'default' : 'outline'}
        aria-pressed={value === null}
        onClick={() => onChange(null)}
      >
        All
      </Button>
      {levels.map((level) => (
        <Button
          key={level}
          size="sm"
          variant={value === level ? 'default' : 'outline'}
          aria-pressed={value === level}
          onClick={() => onChange(level)}
        >
          HSK {level}
        </Button>
      ))}
    </div>
  );
}