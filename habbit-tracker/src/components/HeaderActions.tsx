"use client";

import { useState } from "react";
import Link from "next/link";
import { useStore, THEMES } from "@/store/useStore";
import { useAuth } from "@/hooks/useAuth";
import ConfirmDialog from "@/components/ui/ConfirmDialog";

export default function HeaderActions() {
  const { theme, setTheme, mode, toggleMode } = useStore();
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);

  return (
    <>
      <div className="flex items-center gap-2">
        {/* Light/Dark toggle (only for flexible themes) */}
        {theme === "modern" && <button
          type="button"
          onClick={toggleMode}
          aria-label="Toggle theme"
          className="flex h-11 w-11 items-center justify-center rounded-2xl border border-zinc-200/70 bg-white text-zinc-500 shadow-sm transition-all hover:text-zinc-800 active:scale-95 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:text-zinc-100"
        >
          {mode === "light" ? (
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 12.1A9 9 0 1 1 11.9 2.25 7.5 7.5 0 0 0 21.75 12.1Z" />
            </svg>
          ) : (
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-4.773-4.227-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z" />
            </svg>
          )}
        </button>}

        {/* Theme/User menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-label="Settings"
            className="flex h-11 items-center gap-2 rounded-2xl border border-zinc-200/70 bg-white py-0 pl-2 pr-3.5 shadow-sm transition-all active:scale-95 dark:border-zinc-800 dark:bg-zinc-900"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-gradient-to-br from-accent to-accent-strong text-xs font-bold text-white">
              {user?.displayName?.charAt(0) || user?.email?.charAt(0) || "U"}
            </span>
            <span className="hidden text-xs font-semibold text-zinc-600 sm:block dark:text-zinc-300">
              {user?.displayName || user?.email?.split("@")[0] || "Account"}
            </span>
            <svg className="h-4 w-4 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
            </svg>
          </button>

          {open && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
              <div className="absolute right-0 z-40 mt-2 w-64 overflow-hidden rounded-2xl border border-zinc-200/70 bg-white p-2 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900">
                <div className="px-3 pb-2 pt-1 text-[11px] font-semibold uppercase tracking-wide text-zinc-400">
                  Accent color
                </div>
                <div className="grid grid-cols-3 gap-2 px-1">
                  {THEMES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTheme(t.id)}
                      title={t.label}
                      aria-label={t.label}
                      className={`flex h-9 items-center justify-center rounded-xl transition-all ${
                        theme === t.id
                          ? "ring-2 ring-zinc-800 ring-offset-2 dark:ring-zinc-100"
                          : ""
                      }`}
                      style={{ background: `var(--accent-${mapThemeVar(t.id)})` }}
                    >
                      {theme === t.id && (
                        <svg className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                        </svg>
                      )}
                    </button>
                  ))}
                </div>
                <Link
                  href="/privacy"
                  onClick={() => setOpen(false)}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-zinc-500 transition-colors hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
                  </svg>
                  Privacy policy
                </Link>
                <button
                  type="button"
                  onClick={() => setConfirmLogout(true)}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-red-500 transition-colors hover:bg-red-50 dark:hover:bg-red-500/10"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15m3 0 3-3m0 0-3-3m3 3H9" />
                  </svg>
                  Sign out
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmLogout}
        title="Sign out?"
        message="You'll need to sign in again to access your data."
        confirmLabel="Sign out"
        onConfirm={() => {
          setConfirmLogout(false);
          logout();
        }}
        onCancel={() => setConfirmLogout(false)}
      />
    </>
  );
}

function mapThemeVar(id: string) {
  switch (id) {
    case "ocean": return "strong";
    case "sunset": return "strong";
    case "violet": return "strong";
    case "rose": return "strong";
    default: return "strong";
  }
}
