"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { monthDays, formatDate } from "@/lib/dateHelpers";

interface Props {
  year: number;
  month: number;
  screenTimes: Record<string, number>;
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
  const hrs = payload[0].value;
  return (
    <div className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs shadow-lg dark:border-zinc-700 dark:bg-zinc-800">
      <div className="font-semibold text-zinc-800 dark:text-zinc-100">Day {label}</div>
      <div className="mt-0.5 text-amber-600 dark:text-amber-400">{hrs} hours screen time</div>
    </div>
  );
}

export default function ScreenTimeChart({ year, month, screenTimes }: Props) {
  const days = monthDays(year, month);
  const hasData = days.some((d) => (screenTimes[formatDate(year, month, d)] ?? 0) > 0);

  if (!hasData) return null;

  const data = days.map((d) => ({
    day: d,
    hours: Number(((screenTimes[formatDate(year, month, d)] ?? 0) / 60).toFixed(2)),
  }));

  const avg = data.filter((d) => d.hours > 0).length
    ? (data.reduce((s, d) => s + d.hours, 0) / data.filter((d) => d.hours > 0).length).toFixed(1)
    : "0";

  return (
    <section className="rounded-2xl border border-zinc-200/70 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <div className="mb-3 flex items-end justify-between">
        <div>
          <h3 className="text-sm font-semibold text-zinc-800 dark:text-zinc-100">Screen time</h3>
          <p className="text-xs text-zinc-400">Daily hours on screen</p>
        </div>
        <div className="text-right">
          <div className="text-lg font-bold text-amber-600 dark:text-amber-400">{avg}h</div>
          <div className="text-[11px] text-zinc-400">avg per day</div>
        </div>
      </div>

      <div className="h-36">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 4, right: 0, left: -26, bottom: 0 }}>
            <defs>
              <linearGradient id="screen" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-zinc-100 dark:text-zinc-800" vertical={false} />
            <XAxis dataKey="day" tick={{ fontSize: 10, fill: "#a1a1aa" }} stroke="transparent" interval={4} tickLine={false} axisLine={false} />
            <YAxis tick={{ fontSize: 10, fill: "#a1a1aa" }} stroke="transparent" tickLine={false} axisLine={false} />
            <Tooltip content={<CustomTooltip />} cursor={{ stroke: "#f59e0b", strokeWidth: 1 }} />
            <Area type="monotone" dataKey="hours" stroke="#f59e0b" strokeWidth={2.5} fill="url(#screen)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
