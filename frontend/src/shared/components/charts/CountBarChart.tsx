// src/shared/components/charts/CountBarChart.tsx
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatNumber } from '@/shared/lib/format';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table';

export interface CountDatum {
  label: string;
  name?: string;
  value: number;
}

interface CountBarChartProps {
  title: string;
  description?: string;
  data: CountDatum[];
  categoryLabel: string;
  unit: string;
  height?: number;
}

const TICK = { fill: 'var(--muted-foreground)', fontSize: 12 } as const;

export function CountBarChart({ title, description, data, categoryLabel, unit, height = 240 }: CountBarChartProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle role="heading" aria-level={2} className="font-display text-base">
          {title}
        </CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent className="space-y-4">
        <ResponsiveContainer width="100%" height={height} minWidth={0}>
          <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis dataKey="label" tick={TICK} tickLine={false} axisLine={{ stroke: 'var(--border)' }} />
            <YAxis allowDecimals={false} tick={TICK} tickLine={false} axisLine={false} width={36} />
            <Tooltip
              cursor={{ fill: 'var(--muted)', opacity: 0.6 }}
              content={({ active, label }) => {
                const datum = active ? data.find((item) => item.label === String(label)) : undefined;
                if (!datum) {
                  return null;
                }
                return (
                  <div className="rounded-lg bg-popover px-3 py-2 text-xs shadow-md ring-1 ring-foreground/10">
                    <p className="text-sm font-semibold tabular-nums text-foreground">
                      {formatNumber(datum.value)} {unit}
                    </p>
                    <p className="text-muted-foreground">{datum.name ?? datum.label}</p>
                  </div>
                );
              }}
            />
            <Bar dataKey="value" fill="var(--primary)" radius={[4, 4, 0, 0]} maxBarSize={24} />
          </BarChart>
        </ResponsiveContainer>

        <details className="text-sm">
          <summary className="w-fit cursor-pointer text-muted-foreground hover:text-foreground">View as table</summary>
          <Table className="mt-2">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>{categoryLabel}</TableHead>
                <TableHead className="text-right capitalize">{unit}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((datum) => (
                <TableRow key={datum.label}>
                  <TableCell>{datum.name ?? datum.label}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatNumber(datum.value)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </details>
      </CardContent>
    </Card>
  );
}