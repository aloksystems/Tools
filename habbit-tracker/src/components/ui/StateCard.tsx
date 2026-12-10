"use client";

interface Props {
  kind: "loading" | "error" | "empty";
  icon?: string;
  title?: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export default function StateCard({
  kind,
  icon,
  title,
  message,
  actionLabel,
  onAction,
}: Props) {
  return (
    <div className="flex min-h-[220px] flex-col items-center justify-center rounded-3xl border border-dashed border-zinc-300 px-6 py-12 text-center dark:border-zinc-700">
      {kind === "loading" ? (
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-zinc-200 border-t-accent" />
      ) : (
        <div className="text-4xl">{icon ?? (kind === "error" ? "⚠️" : "🫥")}</div>
      )}

      {title && (
        <p className="mt-4 text-sm font-semibold text-zinc-700 dark:text-zinc-200">
          {title}
        </p>
      )}
      {message && (
        <p className="mt-1 max-w-xs text-xs text-zinc-400">{message}</p>
      )}

      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 rounded-2xl bg-accent px-5 py-2.5 text-sm font-semibold text-white shadow-lg transition-colors hover:bg-accent-hover"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
