"use client";

import { useEffect, useState } from "react";

const SEEN_KEY = "offline-tip-seen";

/**
 * Shows a one-time, auto-dismissing tip on first launch (a few seconds).
 * It is not a permanent offline indicator.
 */
export default function OfflineBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let seen = false;
    try {
      seen = localStorage.getItem(SEEN_KEY) === "1";
    } catch {
      /* ignore */
    }
    if (seen) return;

    // Show briefly after mount, then hide permanently.
    const showTimer = window.setTimeout(() => setVisible(true), 600);
    const hideTimer = window.setTimeout(
      () => {
        setVisible(false);
        try {
          localStorage.setItem(SEEN_KEY, "1");
        } catch {
          /* ignore */
        }
      },
      5200,
    );

    return () => {
      window.clearTimeout(showTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[60] flex justify-center px-4 pt-3">
      <div className="flex items-center gap-2 rounded-2xl bg-zinc-900/95 px-4 py-2.5 text-sm font-semibold text-white shadow-xl">
        <svg className="h-5 w-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
        </svg>
        App ready — works offline. Changes sync when you reconnect.
      </div>
    </div>
  );
}
