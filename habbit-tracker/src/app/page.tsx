"use client";

import { useMemo, useState } from "react";
import { useStore } from "@/store/useStore";
import { useHabits } from "@/hooks/useHabits";
import { useHabitLogs } from "@/hooks/useHabitLogs";
import { monthDays, formatDate } from "@/lib/dateHelpers";
import AuthGate from "@/components/AuthGate";
import HeaderActions from "@/components/HeaderActions";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import StateCard from "@/components/ui/StateCard";
import { useAuth } from "@/hooks/useAuth";
import MonthSwitcher from "@/components/habit-tracker/MonthSwitcher";
import HabitGrid from "@/components/habit-tracker/HabitGrid";
import HabitForm from "@/components/habit-tracker/HabitForm";
import ProgressChart from "@/components/habit-tracker/ProgressChart";
import ScreenTimeChart from "@/components/habit-tracker/ScreenTimeChart";

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

const todayDate = new Date();
const todayISO = formatDate(todayDate.getFullYear(), todayDate.getMonth(), todayDate.getDate());

function HomeContent() {
  const { currentMonth, setCurrentMonth } = useStore();
  const { user } = useAuth();
  const uid = user?.uid;
  const {
    habits,
    loading: habitsLoading,
    error: habitsError,
    addHabit,
    renameHabit,
    removeHabit,
  } = useHabits(uid);
  const { logs, screenTimes, updateStatus, updateScreenTime } = useHabitLogs(
    uid,
    currentMonth.year,
    currentMonth.month,
  );
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState<{ id: string; name: string } | null>(null);
  const [pendingDelete, setPendingDelete] = useState<{ id: string; name: string } | null>(null);

  const submitHabit = (name: string) => {
    if (editing) renameHabit(editing.id, name);
    else addHabit(name);
    setEditing(null);
  };

  const stats = useMemo(() => {
    if (habits.length === 0) return { avg: 0, full: 0, total: 0 };
    const days = monthDays(currentMonth.year, currentMonth.month);
    let sum = 0;
    let total = 0;
    for (const d of days) {
      const date = formatDate(currentMonth.year, currentMonth.month, d);
      let done = 0;
      for (const h of habits) {
        if (logs[`${h.id}_${date}`]?.status === "done") {
          done++;
          total++;
        }
      }
      sum += (done / habits.length) * 100;
    }
    return { avg: Math.round(sum / days.length), total };
  }, [habits, logs, currentMonth]);

  const { todayDone, streak } = useMemo(() => {
    if (habits.length === 0) return { todayDone: 0, streak: 0 };
    const doneToday = habits.filter((h) => logs[`${h.id}_${todayISO}`]?.status === "done").length;
    let s = 0;
    const cursor = new Date();
    if (doneToday !== habits.length) cursor.setDate(cursor.getDate() - 1);
    for (let i = 0; i < 366; i++) {
      const iso = formatDate(cursor.getFullYear(), cursor.getMonth(), cursor.getDate());
      const allDone = habits.every((h) => logs[`${h.id}_${iso}`]?.status === "done");
      if (!allDone) break;
      s++;
      cursor.setDate(cursor.getDate() - 1);
    }
    return { todayDone: doneToday, streak: s };
  }, [habits, logs]);

  const screenSummary = useMemo(() => {
    const days = monthDays(currentMonth.year, currentMonth.month);
    let total = 0;
    let count = 0;
    for (const d of days) {
      const m = screenTimes[formatDate(currentMonth.year, currentMonth.month, d)] ?? 0;
      if (m > 0) count++;
      total += m;
    }
    return { totalMin: total, avgMin: count ? total / count : 0 };
  }, [screenTimes, currentMonth]);

  const miniCards = [
    { label: "Avg completion", value: `${stats.avg}%`, accent: "text-accent", icon: "🎯" },
    { label: "Current streak", value: streak, accent: "text-orange-500 dark:text-orange-400", icon: "🔥" },
    { label: "Total ticks", value: stats.total, accent: "text-violet-500 dark:text-violet-400", icon: "✅" },
  ];

  const dateLine = todayDate.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" });

  return (
    <div className="space-y-5">
      <header className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[13px] font-medium text-accent">
            {greeting()}, {dateLine}
          </div>
          <h1 className="mt-0.5 text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Habit Tracker
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setShowAdd(true);
            }}
            className="flex h-10 items-center gap-1.5 rounded-2xl bg-accent px-4 text-sm font-semibold text-white shadow-lg transition-all hover:bg-accent-hover active:scale-95"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            <span className="hidden sm:inline">Habit</span>
          </button>
          <HeaderActions />
        </div>
      </header>

      <MonthSwitcher month={currentMonth} onChange={setCurrentMonth} />

      {habitsLoading ? (
        <StateCard kind="loading" />
      ) : habitsError ? (
        <StateCard
          kind="error"
          title="Couldn't load your habits"
          message="Check your connection or Firebase rules, then retry."
          actionLabel="Retry"
          onAction={() => window.location.reload()}
        />
      ) : habits.length === 0 ? (
        <StateCard
          kind="empty"
          icon="🌱"
          title="No habits yet"
          message="Add your first habit to get started."
          actionLabel="+ Add habit"
          onAction={() => {
            setEditing(null);
            setShowAdd(true);
          }}
        />
      ) : (
        <>
          <HabitGrid
            year={currentMonth.year}
            month={currentMonth.month}
            habits={habits}
            logs={logs}
            screenTimes={screenTimes}
            onToggle={updateStatus}
            onScreenTime={updateScreenTime}
            onEdit={(id, name) => {
              setEditing({ id, name });
              setShowAdd(true);
            }}
          />

          <div className="flex items-center justify-center gap-4 text-[11px] font-medium text-zinc-400">
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-accent" /> Done
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-red-500" /> Missed
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-zinc-200 dark:bg-zinc-700" /> Blank
            </span>
          </div>

          {screenSummary.totalMin > 0 && (
            <div className="flex items-center justify-between rounded-2xl border border-zinc-200/70 bg-white px-4 py-3 text-sm shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
              <span className="flex items-center gap-2 font-medium text-zinc-500 dark:text-zinc-400">
                <svg className="h-4 w-4 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                </svg>
                Screen time this month
              </span>
              <span className="font-semibold text-zinc-700 dark:text-zinc-200">
                {(screenSummary.totalMin / 60).toFixed(1)}h total ·{" "}
                {(screenSummary.avgMin / 60).toFixed(1)}h avg/day
              </span>
            </div>
          )}
        </>
      )}

      <section className="relative overflow-hidden rounded-3xl border border-accent/20 bg-gradient-to-br from-accent/15 via-transparent to-sky-100/40 p-5 dark:to-transparent">
        <div className="pointer-events-none absolute -right-6 -top-6 h-28 w-28 rounded-full bg-accent/20 blur-2xl" />
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-accent">Today</p>
            <p className="mt-1 text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              {todayDone}
              <span className="text-base font-semibold text-zinc-400">/{habits.length || 0}</span>{" "}
              <span className="text-base font-semibold text-zinc-700 dark:text-zinc-300">habits done</span>
            </p>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              {streak > 0 ? `🔥 ${streak}-day streak — keep it up!` : "Start today's check-ins ✨"}
            </p>
          </div>
          <div className="hidden h-16 w-16 items-center justify-center rounded-2xl bg-white text-3xl shadow-sm sm:flex dark:bg-zinc-900">
            {todayDone === habits.length && habits.length > 0 ? "🏆" : "📅"}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-3 gap-3">
        {miniCards.map((c) => (
          <div
            key={c.label}
            className="rounded-2xl border border-zinc-200/70 bg-white px-3 py-3 text-center shadow-sm transition-transform hover:-translate-y-0.5 dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className="text-base">{c.icon}</div>
            <div className={`mt-0.5 text-xl font-bold ${c.accent}`}>{c.value}</div>
            <div className="mt-0.5 text-[11px] font-medium text-zinc-400">{c.label}</div>
          </div>
        ))}
      </div>

      {habits.length > 0 && (
        <div className="grid gap-5 lg:grid-cols-2">
          <ProgressChart
            year={currentMonth.year}
            month={currentMonth.month}
            habits={habits}
            logs={logs}
          />
          <ScreenTimeChart
            year={currentMonth.year}
            month={currentMonth.month}
            screenTimes={screenTimes}
          />
        </div>
      )}

      {showAdd && (
        <HabitForm
          initialName={editing?.name}
          onAdd={submitHabit}
          onDelete={
            editing
              ? () => {
                  setPendingDelete(editing);
                  setShowAdd(false);
                }
              : undefined
          }
          onClose={() => {
            setEditing(null);
            setShowAdd(false);
          }}
        />
      )}

      <ConfirmDialog
        open={!!pendingDelete}
        title="Delete this habit?"
        message={
          pendingDelete
            ? `“${pendingDelete.name}” and all its logs will be permanently removed.`
            : undefined
        }
        onConfirm={() => {
          if (pendingDelete) removeHabit(pendingDelete.id);
          setPendingDelete(null);
        }}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}

export default function Home() {
  return (
    <AuthGate>
      <HomeContent />
    </AuthGate>
  );
}
