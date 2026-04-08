import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { WeeklyAdherenceDay } from "../types";

interface ChartData {
  day: string;
  taken: number;
  scheduled: number;
  pct: number;
}

interface WeeklyAdherenceChartProps {
  data: WeeklyAdherenceDay[];
}

const DAY_ABBREVS: Record<string, string> = {
  "0": "Sun",
  "1": "Mon",
  "2": "Tue",
  "3": "Wed",
  "4": "Thu",
  "5": "Fri",
  "6": "Sat",
};

function formatData(data: WeeklyAdherenceDay[]): ChartData[] {
  return data.map((d) => {
    const date = new Date(d.date);
    const day = DAY_ABBREVS[date.getDay().toString()] ?? d.date;
    const taken = Number(d.taken);
    const scheduled = Number(d.scheduled);
    const pct = scheduled > 0 ? Math.round((taken / scheduled) * 100) : 0;
    return { day, taken, scheduled, pct };
  });
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  const taken = payload.find((p) => p.name === "taken")?.value ?? 0;
  const scheduled = payload.find((p) => p.name === "scheduled")?.value ?? 0;
  const pct = scheduled > 0 ? Math.round((taken / scheduled) * 100) : 0;

  return (
    <div className="rounded-lg border border-border bg-card p-3 shadow-md text-sm">
      <p className="font-semibold text-foreground mb-1.5">{label}</p>
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-primary inline-block" />
          <span className="text-muted-foreground">Taken:</span>
          <span className="font-medium text-foreground">{taken}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-primary/30 inline-block" />
          <span className="text-muted-foreground">Scheduled:</span>
          <span className="font-medium text-foreground">{scheduled}</span>
        </div>
        <div className="mt-1.5 pt-1.5 border-t border-border flex items-center gap-2">
          <span className="text-muted-foreground">Adherence:</span>
          <span
            className={`font-bold ${pct >= 80 ? "text-primary" : pct >= 50 ? "text-amber-500" : "text-destructive"}`}
          >
            {pct}%
          </span>
        </div>
      </div>
    </div>
  );
}

export function WeeklyAdherenceChart({ data }: WeeklyAdherenceChartProps) {
  const chartData = formatData(data);

  if (chartData.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center text-muted-foreground text-sm">
        No adherence data available yet
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart
        data={chartData}
        margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
        barCategoryGap="30%"
        barGap={3}
      >
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="oklch(var(--border))"
          vertical={false}
        />
        <XAxis
          dataKey="day"
          tick={{ fontSize: 12, fill: "oklch(var(--muted-foreground))" }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fontSize: 11, fill: "oklch(var(--muted-foreground))" }}
          axisLine={false}
          tickLine={false}
          allowDecimals={false}
        />
        <Tooltip
          content={<CustomTooltip />}
          cursor={{ fill: "oklch(var(--muted))", opacity: 0.5 }}
        />
        <Bar dataKey="taken" name="taken" radius={[4, 4, 0, 0]} maxBarSize={32}>
          {chartData.map((entry) => (
            <Cell
              key={`taken-${entry.day}`}
              fill={
                entry.pct >= 80
                  ? "oklch(var(--primary))"
                  : entry.pct >= 50
                    ? "oklch(var(--chart-4))"
                    : "oklch(var(--destructive))"
              }
            />
          ))}
        </Bar>
        <Bar
          dataKey="scheduled"
          name="scheduled"
          radius={[4, 4, 0, 0]}
          fill="oklch(var(--chart-5))"
          opacity={0.4}
          maxBarSize={32}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
