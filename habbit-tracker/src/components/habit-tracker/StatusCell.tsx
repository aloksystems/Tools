"use client";

import type { HabitStatus } from "@/types";

const cycle: Record<string, HabitStatus> = {
  null: "done",
  done: "missed",
  missed: null,
};

interface Props {
  status: HabitStatus;
  disabled?: boolean;
  onToggle: () => void;
}

export default function StatusCell({ status, disabled, onToggle }: Props) {
  const base =
    "flex h-11 w-full items-center justify-center rounded-lg text-sm font-bold transition-all duration-150 will-change-transform";
  const tone =
    status === "done"
      ? "bg-accent text-white shadow-sm hover:bg-accent-hover"
      : status === "missed"
        ? "bg-red-500 text-white shadow-sm hover:bg-red-600"
        : "bg-zinc-100 text-zinc-300 hover:bg-accent-soft hover:text-accent dark:bg-zinc-800 dark:text-zinc-600 dark:hover:bg-zinc-700";

  return (
    <button
      type="button"
      aria-label={status === "done" ? "Done" : status === "missed" ? "Missed" : "Blank"}
      disabled={disabled}
      onClick={onToggle}
      className={`${base} ${tone} ${disabled ? "opacity-40" : "active:scale-90"}`}
    >
      {status === "done" ? (
        <span className="status-pop">✓</span>
      ) : status === "missed" ? (
        <span className="status-pop">✗</span>
      ) : (
        <span className="h-1.5 w-1.5 rounded-full bg-current" />
      )}
    </button>
  );
}

export { cycle as statusCycle };
