"use client";

import { useState } from "react";

interface Props {
  onAdd: (name: string) => void;
  onClose: () => void;
  initialName?: string;
  onDelete?: () => void;
}

const suggestions = ["Gym", "Study", "Meditation", "Read 10 pages", "Drink water", "No junk food"];

export default function HabitForm({ onAdd, onClose, initialName, onDelete }: Props) {
  const [name, setName] = useState(initialName ?? "");
  const isEdit = Boolean(initialName);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAdd(name);
    setName("");
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <form
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        className="modal-pop w-full max-w-md rounded-3xl bg-white p-6 pb-8 shadow-2xl dark:bg-zinc-900"
      >
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-zinc-200 sm:hidden dark:bg-zinc-700" />

        <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
          {isEdit ? "Rename habit" : "Add a new habit"}
        </h3>
        <p className="mt-0.5 text-sm text-zinc-400">
          {isEdit ? "Update the name of this habit." : "Track it daily with ticks, crosses & screen time."}
        </p>

        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Gym, Study, Meditation"
          className="mt-4 w-full rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-900 outline-none transition-colors placeholder:text-zinc-400 focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-500/10 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:focus:bg-zinc-800"
        />

        <div className="mt-3 flex flex-wrap gap-2">
          {suggestions.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setName(s)}
              className="rounded-full border border-zinc-200 px-3 py-1 text-xs font-medium text-zinc-500 transition-colors hover:border-emerald-400 hover:text-emerald-600 dark:border-zinc-700 dark:text-zinc-400 dark:hover:border-emerald-500 dark:hover:text-emerald-400"
            >
              {s}
            </button>
          ))}
        </div>

        {isEdit && onDelete && (
          <button
            type="button"
            onClick={onDelete}
            className="mt-5 w-full rounded-2xl border border-red-200 py-3 text-sm font-semibold text-red-500 transition-colors hover:bg-red-50 dark:border-red-500/30 dark:hover:bg-red-500/10"
          >
            Delete habit
          </button>
        )}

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
            disabled={!name.trim()}
            className="flex-1 rounded-2xl bg-accent py-3 text-sm font-semibold text-white shadow-lg transition-colors hover:bg-accent-hover disabled:opacity-40 disabled:shadow-none"
          >
            {isEdit ? "Save changes" : "Add habit"}
          </button>
        </div>
      </form>
    </div>
  );
}
