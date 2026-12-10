"use client";

import { useToast, type ToastType } from "@/store/useToast";

const styles: Record<ToastType, string> = {
  success: "bg-emerald-600 text-white",
  error: "bg-red-500 text-white",
  info: "bg-zinc-800 text-white",
};

const icons: Record<ToastType, string> = {
  success: "✓",
  error: "✕",
  info: "ℹ",
};

export default function Toaster() {
  const toasts = useToast((s) => s.toasts);
  const remove = useToast((s) => s.remove);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[70] flex flex-col items-center gap-2 px-4">
      {toasts.map((t) => (
        <button
          key={t.id}
          type="button"
          onClick={() => remove(t.id)}
          className={`pointer-events-auto flex max-w-sm items-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold shadow-2xl ${styles[t.type]}`}
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20 text-xs">
            {icons[t.type]}
          </span>
          {t.message}
        </button>
      ))}
    </div>
  );
}
