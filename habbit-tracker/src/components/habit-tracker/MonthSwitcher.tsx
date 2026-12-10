"use client";

import { monthLabel } from "@/lib/dateHelpers";
import type { MonthState } from "@/types";

interface Props {
  month: MonthState;
  onChange: (m: MonthState) => void;
}

export default function MonthSwitcher({ month, onChange }: Props) {
  const today = new Date();

  const shift = (delta: number) => {
    const d = new Date(month.year, month.month + delta, 1);
    onChange({ year: d.getFullYear(), month: d.getMonth() });
  };

  const isCurrent =
    month.year === today.getFullYear() && month.month === today.getMonth();

  const btn =
    "flex h-9 w-9 items-center justify-center rounded-full text-zinc-500 transition-colors hover:bg-zinc-100 active:scale-95 dark:text-zinc-300 dark:hover:bg-zinc-800";

  return (
    <div className="flex items-center justify-between rounded-2xl border border-zinc-200/70 bg-white px-2 py-1.5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <button type="button" onClick={() => shift(-1)} aria-label="Previous month" className={btn}>
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
        </svg>
      </button>

      <div className="flex flex-col items-center leading-tight">
        <span className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
          {monthLabel(month.year, month.month)}
        </span>
        {!isCurrent && (
          <button
            type="button"
            onClick={() => onChange({ year: today.getFullYear(), month: today.getMonth() })}
            className="text-[11px] font-medium text-emerald-600 hover:underline dark:text-emerald-400"
          >
            Back to today
          </button>
        )}
      </div>

      <button type="button" onClick={() => shift(1)} aria-label="Next month" className={btn}>
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
        </svg>
      </button>
    </div>
  );
}
