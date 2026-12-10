"use client";

import { monthDays, weekdayLabel, formatDate } from "@/lib/dateHelpers";
import type { Habit, HabitStatus } from "@/types";
import StatusCell, { statusCycle } from "./StatusCell";

interface Props {
  year: number;
  month: number;
  habits: Habit[];
  logs: Record<string, { status: HabitStatus; screenTime: number }>;
  screenTimes: Record<string, number>;
  onToggle: (habitId: string, date: string, next: HabitStatus) => void;
  onScreenTime: (date: string, minutes: number) => void;
  onEdit: (id: string, name: string) => void;
}

const DAY_W = "w-12";
const LABEL_W = "w-32";

const avatarPalette = [
  "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300",
  "bg-sky-100 text-sky-700 dark:bg-sky-900/50 dark:text-sky-300",
  "bg-violet-100 text-violet-700 dark:bg-violet-900/50 dark:text-violet-300",
  "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300",
  "bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300",
  "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300",
];

function avatarClass(name: string) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return avatarPalette[h % avatarPalette.length];
}

export default function HabitGrid({
  year,
  month,
  habits,
  logs,
  screenTimes,
  onToggle,
  onScreenTime,
  onEdit,
}: Props) {
  const days = monthDays(year, month);
  const now = new Date();
  const todayKey = formatDate(now.getFullYear(), now.getMonth(), now.getDate());

  const blank = (h: Habit, day: number) => {
    const date = formatDate(year, month, day);
    return logs[`${h.id}_${date}`]?.status ?? null;
  };

  return (
    <div className="mb-2 overflow-x-auto rounded-2xl border border-zinc-200/70 bg-white p-2 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <div className="min-w-max">
        {/* Day header */}
        <div className="flex border-b border-zinc-100 dark:border-zinc-800">
          <div
            className={`${LABEL_W} sticky left-0 z-10 flex items-center gap-2 bg-white px-3 py-2.5 dark:bg-zinc-900`}
          >
            <span className="text-[11px] font-semibold uppercase tracking-wide text-zinc-400">
              Habit
            </span>
          </div>
          {days.map((d) => {
            const date = formatDate(year, month, d);
            const isToday = date === todayKey;
            return (
              <div
                key={d}
                className={`${DAY_W} flex flex-col items-center justify-center py-2 ${
                  isToday ? "rounded-lg bg-accent-tint" : ""
                }`}
              >
                <span className={`text-sm font-semibold ${isToday ? "text-accent" : "text-zinc-800 dark:text-zinc-200"}`}>
                  {d}
                </span>
                <span className="text-[10px] font-medium text-zinc-400">
                  {weekdayLabel(year, month, d)}
                </span>
              </div>
            );
          })}
          <div className="flex w-14 items-center justify-center border-l border-zinc-100 dark:border-zinc-800">
            <span className="text-[10px] font-semibold uppercase text-zinc-400">Done</span>
          </div>
        </div>

        {/* Habit rows */}
        {habits.map((h) => {
          const doneCount = days.filter((d) => blank(h, d) === "done").length;
          const pct = Math.round((doneCount / days.length) * 100);
          return (
            <div
              key={h.id}
              className="group flex border-b border-zinc-100 last:border-b-0 dark:border-zinc-800/70"
            >
              <div
                className={`${LABEL_W} sticky left-0 z-10 flex items-center bg-white/95 px-2 py-1.5 backdrop-blur dark:bg-zinc-900/95`}
              >
                <button
                  type="button"
                  onClick={() => onEdit(h.id, h.name)}
                  title={`Edit ${h.name}`}
                  aria-label={`Edit ${h.name}`}
                  className="flex min-w-0 flex-1 items-center gap-2 rounded-lg p-1 text-left transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/60"
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${avatarClass(h.name)}`}
                  >
                    {h.name.charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium text-zinc-800 dark:text-zinc-200">
                      {h.name}
                    </div>
                    <div className="h-1 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                      <div
                        className="h-full rounded-full bg-accent transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                  <svg
                    className="h-4 w-4 shrink-0 text-zinc-300 dark:text-zinc-600"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.832 19.82a4.5 4.5 0 0 1-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 0 1 1.13-1.897L16.863 4.487Z" />
                  </svg>
                </button>
              </div>

              {days.map((d) => {
                const date = formatDate(year, month, d);
                const status = blank(h, d);
                const locked = date !== todayKey;
                return (
                  <div key={d} className={`${DAY_W} flex items-center justify-center p-0.5`}>
                    <StatusCell
                      status={status}
                      disabled={locked}
                      onToggle={() => onToggle(h.id, date, statusCycle[String(status)])}
                    />
                  </div>
                );
              })}

              <div className="flex w-14 flex-col items-center justify-center border-l border-zinc-100 dark:border-zinc-800">
                <span className="text-sm font-bold text-zinc-700 dark:text-zinc-200">
                  {doneCount}<span className="text-[10px] font-medium text-zinc-400">/{days.length}</span>
                </span>
              </div>
            </div>
          );
        })}

        {/* Screen time row */}
        <div className="flex border-t border-zinc-100 bg-amber-50/60 dark:border-zinc-800 dark:bg-zinc-800/30">
          <div
            className={`${LABEL_W} sticky left-0 z-10 flex items-center gap-2 bg-amber-50/95 px-3 py-2.5 backdrop-blur dark:bg-zinc-800/95`}
          >
            <svg className="h-4 w-4 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
            </svg>
            <span className="text-[11px] font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-400">
              Screen
            </span>
          </div>
          {days.map((d) => {
            const date = formatDate(year, month, d);
            const mins = screenTimes[date] ?? 0;
            const locked = date !== todayKey;
            return (
              <div key={d} className={`${DAY_W} flex items-center justify-center py-1`}>
                <input
                  type="number"
                  min={0}
                  step={0.25}
                  value={mins === 0 ? "" : mins / 60}
                  placeholder="–"
                  disabled={locked}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    onScreenTime(date, isNaN(v) ? 0 : Math.round(v * 60));
                  }}
                  className="w-11 rounded-lg border border-transparent bg-transparent py-1 text-center text-xs text-amber-800 outline-none transition-colors placeholder:text-amber-300 focus:border-amber-400 focus:bg-white disabled:cursor-not-allowed disabled:opacity-40 dark:text-amber-200 dark:focus:bg-zinc-900"
                />
              </div>
            );
          })}
          <div className="flex w-14 items-center justify-center border-l border-zinc-100 dark:border-zinc-800">
            <span className="text-[11px] font-bold text-amber-700 dark:text-amber-400">
              {Math.round(
                days.reduce((s, d) => s + (screenTimes[formatDate(year, month, d)] ?? 0), 0) / 60,
              )}
              h
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
