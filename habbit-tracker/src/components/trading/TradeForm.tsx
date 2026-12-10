"use client";

import { useMemo, useState } from "react";
import type { Trade, TradeResult, TradeType } from "@/types";

export type TradeInput = {
  dateTime: number;
  type: TradeType;
  price: number;
  qty: number;
  slPts: number;
  tpPts: number;
  brokerage: number;
  result: TradeResult;
  notes?: string;
};

interface Props {
  onAdd: (data: TradeInput) => void;
  onClose: () => void;
  edited?: Trade | null;
  onUpdate?: (id: string, data: TradeInput) => void;
}

type FormState = {
  dateTime: string;
  type: TradeType;
  price: string;
  qty: string;
  slPts: string;
  tpPts: string;
  brokerage: string;
  result: TradeResult;
  notes: string;
};

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

function todayLocal(): string {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const empty: FormState = {
  dateTime: todayLocal(),
  type: "call",
  price: "",
  qty: "",
  slPts: "",
  tpPts: "",
  brokerage: "",
  result: "",
  notes: "",
};

const fieldCls =
  "w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm text-zinc-900 outline-none transition-colors placeholder:text-zinc-400 focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-500/10 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:focus:bg-zinc-800";
const labelCls = "mb-1.5 block text-xs font-semibold text-zinc-500 dark:text-zinc-400";

export default function TradeForm({ onAdd, onClose, edited, onUpdate }: Props) {
  const [form, setForm] = useState<FormState>(() =>
    edited
      ? {
          dateTime: new Date(edited.dateTime).toISOString().slice(0, 16),
          type: edited.type,
          price: String(edited.price),
          qty: String(edited.qty),
          slPts: String(edited.slPts),
          tpPts: String(edited.tpPts),
          brokerage: String(edited.brokerage ?? 0),
          result: edited.result,
          notes: edited.notes ?? "",
        }
      : empty,
  );
  const isEdit = Boolean(edited);
  const set = (patch: Partial<FormState>) => setForm((f) => ({ ...f, ...patch }));

  const price = parseFloat(form.price);
  const qty = parseFloat(form.qty);
  const slPts = parseFloat(form.slPts);
  const tpPts = parseFloat(form.tpPts);
  const brokerage = parseFloat(form.brokerage) || 0;

  const deployed = useMemo(() => {
    if (isNaN(price) || isNaN(qty)) return null;
    return price * qty;
  }, [price, qty]);

  // P&L per result
  const tpAmount = !isNaN(qty) && !isNaN(tpPts) ? qty * tpPts - brokerage : null;
  const slAmount = !isNaN(qty) && !isNaN(slPts) ? qty * slPts + brokerage : null;
  const pnl =
    form.result === "tp_hit"
      ? tpAmount
      : form.result === "sl_hit"
        ? slAmount !== null ? -slAmount : null
        : null;

  // Restrict the date picker to today only
  const todayStr = todayLocal();
  const dayOnly = todayStr.slice(0, 10);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isNaN(price) || isNaN(qty) || isNaN(slPts) || isNaN(tpPts)) return;
    const payload: TradeInput = {
      dateTime: form.dateTime ? new Date(form.dateTime).getTime() : Date.now(),
      type: form.type,
      price,
      qty,
      slPts,
      tpPts,
      brokerage,
      result: form.result,
      notes: form.notes.trim() || undefined,
    };
    if (isEdit && edited && onUpdate) {
      onUpdate(edited.id, payload);
    } else {
      onAdd(payload);
    }
    setForm(empty);
    onClose();
  };

  const resultBtn = (r: TradeResult, label: string, activeCls: string) => (
    <button
      key={r}
      type="button"
      onClick={() => set({ result: r })}
      className={`rounded-xl px-3 py-2 text-xs font-semibold transition-all ${
        form.result === r
          ? activeCls
          : "border border-zinc-200 bg-zinc-50 text-zinc-500 hover:border-zinc-300 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400"
      }`}
    >
      {label}
    </button>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <form
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        className="modal-pop max-h-[92vh] w-full max-w-md overflow-y-auto rounded-3xl bg-white p-6 pb-8 shadow-2xl dark:bg-zinc-900"
      >
        <div className="mb-5">
          <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
            {isEdit ? "Edit trade" : "New trade"}
          </h3>
          <p className="text-xs text-zinc-400">
            {isEdit ? "Update this trade entry." : "Log a trade to your journal."}
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <label className={labelCls}>Date & time (today only)</label>
            <input
              type="datetime-local"
              value={form.dateTime}
              min={`${dayOnly}T00:00`}
              max={`${dayOnly}T23:59`}
              onChange={(e) => set({ dateTime: e.target.value })}
              className={fieldCls}
            />
          </div>

          <div>
            <label className={labelCls}>Type</label>
            <div className="grid grid-cols-2 gap-2">
              {(["call", "put"] as TradeType[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => set({ type: t })}
                  className={`rounded-xl py-2.5 text-sm font-bold uppercase tracking-wide transition-all ${
                    form.type === t
                      ? t === "call"
                        ? "bg-accent text-white shadow-lg"
                        : "bg-red-500 text-white shadow-lg"
                      : "border border-zinc-200 bg-zinc-50 text-zinc-500 hover:border-zinc-300 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Entry price</label>
              <input type="number" step="any" min="0" value={form.price} onChange={(e) => set({ price: e.target.value })} className={fieldCls} placeholder="0.00" />
            </div>
            <div>
              <label className={labelCls}>Quantity</label>
              <input type="number" step="any" min="0" value={form.qty} onChange={(e) => set({ qty: e.target.value })} className={fieldCls} placeholder="0" />
            </div>
            <div>
              <label className={labelCls}>SL points</label>
              <input type="number" step="any" min="0" value={form.slPts} onChange={(e) => set({ slPts: e.target.value })} className={fieldCls} placeholder="0.00" />
            </div>
            <div>
              <label className={labelCls}>TP points</label>
              <input type="number" step="any" min="0" value={form.tpPts} onChange={(e) => set({ tpPts: e.target.value })} className={fieldCls} placeholder="0.00" />
            </div>
            <div>
              <label className={labelCls}>Brokerage</label>
              <input type="number" step="any" min="0" value={form.brokerage} onChange={(e) => set({ brokerage: e.target.value })} className={fieldCls} placeholder="0" />
            </div>
          </div>

          {deployed !== null && (
            <div className="flex items-center justify-between rounded-xl bg-zinc-100 px-4 py-3 text-sm dark:bg-zinc-800">
              <span className="font-medium text-zinc-500 dark:text-zinc-400">Deployed amount</span>
              <span className="font-bold text-zinc-800 dark:text-zinc-100">
                ₹{Math.round(deployed * 100) / 100}
              </span>
            </div>
          )}

          {pnl !== null && (
            <div
              className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold ${
                pnl >= 0
                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300"
                  : "bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400"
              }`}
            >
              <span>
                {form.result === "tp_hit" ? "If TP hit" : "If SL hit"}
              </span>
              <span>{pnl >= 0 ? "+" : ""}{Math.round(pnl * 100) / 100}</span>
            </div>
          )}

          <div>
            <label className={labelCls}>Result</label>
            <div className="grid grid-cols-2 gap-2">
              {resultBtn("tp_hit", "✅ TP hit", "bg-accent text-white shadow-lg")}
              {resultBtn("sl_hit", "❌ SL hit", "bg-red-500 text-white shadow-lg")}
              {resultBtn("manual", "Manual exit", "bg-zinc-800 text-white shadow-lg")}
              {resultBtn("breakeven", "Breakeven", "bg-amber-500 text-white shadow-lg")}
            </div>
          </div>

          <div>
            <label className={labelCls}>Notes (optional)</label>
            <input value={form.notes} onChange={(e) => set({ notes: e.target.value })} className={fieldCls} placeholder="e.g. Nifty, expiry…" />
          </div>
        </div>

        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-2xl border border-zinc-200 py-3 text-sm font-semibold text-zinc-600 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isNaN(price) || isNaN(qty) || isNaN(slPts) || isNaN(tpPts)}
            className="flex-1 rounded-2xl bg-accent py-3 text-sm font-semibold text-white shadow-lg transition-colors hover:bg-accent-hover disabled:opacity-40 disabled:shadow-none"
          >
            {isEdit ? "Save changes" : "Save trade"}
          </button>
        </div>
      </form>
    </div>
  );
}
