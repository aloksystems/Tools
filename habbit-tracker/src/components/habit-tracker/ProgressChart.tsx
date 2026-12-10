"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { monthDays, formatDate } from "@/lib/dateHelpers";
import type { Habit, HabitStatus } from "@/types";

interface Props {
  year: number;
  month: number;
  habits: Habit[];
  logs: Record<string, { status: HabitStatus }>;
}

function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { value?: number | string }[];
  label?: string | number;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs shadow-lg dark:border-zinc-700 dark:bg-zinc-800">
      <div className="font-semibold text-zinc-800 dark:text-zinc-100">Day {label}</div>
      <div className="mt-0.5 text-emerald-600 dark:text-emerald-400">
        {payload[0].value}% completed
      </div>
    </div>
  );
}

export default function ProgressChart({ year, month, habits, logs }: Props) {
  const days = monthDays(year, month);

  const data = days.map((d) => {
    const date = formatDate(year, month, d);
    const done = habits.filter((h) => logs[`${h.id}_${date}`]?.status === "done").length;
    const total = habits.length;
    return {
      day: d,
      completion: total ? Math.round((done / total) * 100) : 0,
    };
  });

  const average = habits.length
    ? Math.round(data.reduce((s, d) => s + d.completion, 0) / data.length)
    : 0;

  return (
    <section className="rounded-2xl border border-zinc-200/70 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <div className="mb-3 flex items-end justify-between">
        <div>
          <h3 className="text-sm font-semibold text-zinc-800 dark:text-zinc-100">
            Monthly completion
          </h3>
          <p className="text-xs text-zinc-400">Daily % of habits done</p>
        </div>
        <div className="text-right">
          <div className="text-lg font-bold text-accent">{average}%</div>
          <div className="text-[11px] text-zinc-400">month average</div>
        </div>
      </div>

      <div className="h-44">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 4, right: 0, left: -26, bottom: 0 }}>
            <defs>
              <linearGradient id="completion" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--accent)" />
                <stop offset="100%" stopColor="var(--accent)" stopOpacity={0.5} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-zinc-100 dark:text-zinc-800" vertical={false} />
            <XAxis dataKey="day" tick={{ fontSize: 10, fill: "#a1a1aa" }} stroke="transparent" interval={4} tickLine={false} axisLine={false} />
            <YAxis tick={{ fontSize: 10, fill: "#a1a1aa" }} stroke="transparent" domain={[0, 100]} tickLine={false} axisLine={false} />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: "var(--accent-tint)" }} />
            <Bar dataKey="completion" fill="url(#completion)" radius={[4, 4, 0, 0]} maxBarSize={18} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
