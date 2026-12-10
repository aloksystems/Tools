"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";

export default function Login() {
  const { login } = useAuth();
  const [error, setError] = useState("");

  const handle = async () => {
    try {
      setError("");
      await login();
    } catch (e) {
      console.error("Sign-in error:", e);
      const code = (e as { code?: string })?.code;
      const messages: Record<string, string> = {
        "auth/invalid-api-key":
          "Firebase API key is missing or invalid in your environment variables.",
        "auth/unauthorized-domain":
          "This domain is not authorized for Google sign-in. Add it in Firebase Authentication settings.",
        "auth/operation-not-allowed":
          "Google sign-in is not enabled in Firebase Authentication.",
        "auth/popup-blocked":
          "Pop-up was blocked. Allow pop-ups for this site and try again.",
        "auth/popup-closed-by-user": "Sign-in window was closed. Try again.",
      };
      setError(
        (code && messages[code]) ||
          (e instanceof Error ? e.message : "Sign-in failed. Please try again."),
      );
    }
  };

  return (
    <div className="flex min-h-[70vh] items-center justify-center">
      <div className="w-full max-w-sm rounded-3xl border border-zinc-200/70 bg-white p-8 text-center shadow-xl dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-accent to-accent-strong text-3xl shadow-lg">
          🌱
        </div>
        <h1 className="mt-5 text-xl font-bold text-zinc-900 dark:text-zinc-50">
          Habit Tracker & Trading Journal
        </h1>
        <p className="mt-1.5 text-sm text-zinc-400">
          Sign in to save your habits, streaks & trades.
        </p>

        <button
          type="button"
          onClick={handle}
          className="mt-7 flex w-full items-center justify-center gap-3 rounded-2xl border border-zinc-200 bg-white py-3 text-sm font-semibold text-zinc-700 shadow-sm transition-all hover:bg-zinc-50 active:scale-[0.98] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
        >
          <svg className="h-5 w-5" viewBox="0 0 48 48">
            <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.1 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z" />
            <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.1 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
            <path fill="#4CAF50" d="M24 44c5.2 0 10-2 13.6-5.2l-6.3-5.3C29.6 35 27 36 24 36c-5.2 0-9.7-3.3-11.3-8l-6.5 5C9.7 39.7 16.3 44 24 44z" />
            <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.2 5.7l6.3 5.3C40.8 36.5 44 30.4 44 24c0-1.3-.1-2.6-.4-3.9z" />
          </svg>
          Continue with Google
        </button>

        {error && <p className="mt-4 text-xs font-medium text-red-500">{error}</p>}

        <div className="mt-6 flex items-center justify-center gap-2 text-[11px] text-zinc-400">
          <span>Your data stays private.</span>
          <Link href="/privacy" className="font-medium text-accent underline">
            Privacy policy
          </Link>
        </div>
      </div>
    </div>
  );
}
