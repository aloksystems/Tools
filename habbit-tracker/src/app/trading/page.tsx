"use client";

import { useState } from "react";
import { useTrades } from "@/hooks/useTrades";
import AuthGate from "@/components/AuthGate";
import HeaderActions from "@/components/HeaderActions";
import TradeForm from "@/components/trading/TradeForm";
import TradeList from "@/components/trading/TradeList";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import StateCard from "@/components/ui/StateCard";
import { useAuth } from "@/hooks/useAuth";
import type { Trade } from "@/types";

function TradingContent() {
  const { user } = useAuth();
  const uid = user?.uid;
  const { trades, loading, error, addTrade, updateTrade, removeTrade } = useTrades(uid);
  const [editing, setEditing] = useState<Trade | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Trade | null>(null);

  const wins = trades.filter((t) => t.result === "tp_hit").length;
  const losses = trades.filter((t) => t.result === "sl_hit").length;
  const settled = wins + losses;
  const winRate = settled ? Math.round((wins / settled) * 100) : 0;

  const netPnl = trades.reduce((s, t) => {
    const brk = t.brokerage ?? 0;
    if (t.result === "tp_hit") {
      return s + (t.qty * t.tpPts - brk);
    }
    if (t.result === "sl_hit") {
      return s - (t.qty * t.slPts + brk);
    }
    return s;
  }, 0);

  const stats = [
    {
      label: "Net P&L",
      value: netPnl === 0 ? "₹0" : `${netPnl > 0 ? "+" : ""}₹${Math.round(netPnl)}`,
      accent: netPnl >= 0 ? "text-accent" : "text-red-600 dark:text-red-400",
      icon: netPnl >= 0 ? "📈" : "📉",
    },
    { label: "Total trades", value: trades.length, accent: "text-zinc-900 dark:text-zinc-100", icon: "🗂️" },
    { label: "Wins", value: wins, accent: "text-accent", icon: "✅" },
    { label: "Win rate", value: settled ? `${winRate}%` : "–", accent: "text-sky-600 dark:text-sky-400", icon: "🎯" },
  ];

  return (
    <div className="space-y-5">
      <header className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Trading Journal
          </h1>
          <p className="text-sm text-zinc-400">Log every trade, learn from every result.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setShowForm(true);
            }}
            className="flex h-10 items-center gap-1.5 rounded-2xl bg-accent px-4 text-sm font-semibold text-white shadow-lg transition-all hover:bg-accent-hover active:scale-95"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            <span className="hidden sm:inline">Trade</span>
          </button>
          <HeaderActions />
        </div>
      </header>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-2xl border border-zinc-200/70 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className="text-lg">{s.icon}</div>
            <div className={`mt-1 text-2xl font-bold ${s.accent}`}>{s.value}</div>
            <div className="mt-0.5 text-[11px] font-medium text-zinc-400">{s.label}</div>
          </div>
        ))}
      </div>

      {loading ? (
        <StateCard kind="loading" />
      ) : error ? (
        <StateCard
          kind="error"
          title="Couldn't load your trades"
          message="Check your connection or Firebase rules, then retry."
          actionLabel="Retry"
          onAction={() => window.location.reload()}
        />
      ) : (
        <TradeList
          trades={trades}
          onEdit={(t) => {
            setEditing(t);
            setShowForm(true);
          }}
          onDeleteRequest={setPendingDelete}
        />
      )}

      {showForm && (
        <TradeForm
          edited={editing}
          onAdd={(data) => addTrade({ ...data, result: data.result })}
          onUpdate={(id, data) => updateTrade(id, { ...data, result: data.result })}
          onClose={() => {
            setEditing(null);
            setShowForm(false);
          }}
        />
      )}

      <ConfirmDialog
        open={!!pendingDelete}
        title="Delete this trade?"
        message={
          pendingDelete
            ? `${pendingDelete.type.toUpperCase()} ${pendingDelete.price} × ${pendingDelete.qty} will be removed from your journal.`
            : undefined
        }
        onConfirm={() => {
          if (pendingDelete) removeTrade(pendingDelete.id);
          setPendingDelete(null);
        }}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}

export default function TradingPage() {
  return (
    <AuthGate>
      <TradingContent />
    </AuthGate>
  );
}
