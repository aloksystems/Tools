"use client";

import type { Trade } from "@/types";

interface Props {
  trades: Trade[];
  onEdit: (trade: Trade) => void;
  onDeleteRequest: (trade: Trade) => void;
}

const resultMeta: Record<string, { label: string; cls: string }> = {
  tp_hit: { label: "TP hit", cls: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300" },
  sl_hit: { label: "SL hit", cls: "bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400" },
  manual: { label: "Manual", cls: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300" },
  breakeven: { label: "Breakeven", cls: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300" },
};

function pnlFor(t: Trade): number | null {
  const brk = t.brokerage ?? 0;
  if (t.result === "tp_hit") {
    return Math.round((t.qty * t.tpPts - brk) * 100) / 100;
  }
  if (t.result === "sl_hit") {
    return Math.round(-(t.qty * t.slPts + brk) * 100) / 100;
  }
  return null;
}

const typeCls = (t: Trade) =>
  t.type === "call"
    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
    : "bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400";

export default function TradeList({ trades, onEdit, onDeleteRequest }: Props) {
  if (trades.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-zinc-300 py-14 text-center dark:border-zinc-700">
        <div className="text-4xl">📈</div>
        <p className="mt-3 text-sm font-medium text-zinc-600 dark:text-zinc-300">No trades yet</p>
        <p className="text-xs text-zinc-400">Tap “+ Trade” to log your first entry.</p>
      </div>
    );
  }

  return (
    <ul className="grid gap-3 lg:grid-cols-2">
      {trades.map((t) => {
        const meta = resultMeta[t.result];
        const pnl = pnlFor(t);
        return (
          <li
            key={t.id}
            className="group rounded-2xl border border-zinc-200/70 bg-white p-4 shadow-sm transition-shadow hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className="flex items-start gap-3">
              <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold uppercase ${typeCls(t)}`}>
                {t.type.charAt(0)}
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                    {t.price} <span className="font-medium text-zinc-400">×</span> {t.qty}
                  </span>
                  {meta && (
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${meta.cls}`}>
                      {meta.label}
                    </span>
                  )}
                </div>

                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-zinc-400">
                  <span>SL {t.slPts} pts</span>
                  <span className="h-1 w-1 rounded-full bg-zinc-300 dark:bg-zinc-600" />
                  <span>TP {t.tpPts} pts</span>
                  <span className="h-1 w-1 rounded-full bg-zinc-300 dark:bg-zinc-600" />
                  <span>Brk ₹{t.brokerage ?? 0}</span>
                  <span className="h-1 w-1 rounded-full bg-zinc-300 dark:bg-zinc-600" />
                  <span>{new Date(t.dateTime).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</span>
                </div>

                {t.notes && <div className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">{t.notes}</div>}

                {pnl !== null && (
                  <div className={`mt-2 inline-flex rounded-lg px-2.5 py-1 text-sm font-bold ${pnl >= 0 ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400" : "bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400"}`}>
                    {pnl >= 0 ? "+" : ""}{pnl}
                  </div>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-0.5">
                <button
                  type="button"
                  onClick={() => onEdit(t)}
                  aria-label="Edit trade"
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-300"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.832 19.82a4.5 4.5 0 0 1-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 0 1 1.13-1.897L16.863 4.487Z" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteRequest(t)}
                  aria-label="Delete trade"
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-zinc-400 transition-colors hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-500/10"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
