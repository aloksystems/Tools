"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const CONSENT_KEY = "cookie-consent";
export const CONSENT_EVENT = "todo:cookie-consent";

export default function CookieConsent() {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let stored: string | null = null;
    try {
      stored = localStorage.getItem(CONSENT_KEY);
    } catch {
      /* ignore */
    }
    if (!stored) setOpen(true); // eslint-disable-line react-hooks/set-state-in-effect
  }, []);

  // Allow re-opening from a footer link even after a decision.
  useEffect(() => {
    const showAlways = () => setOpen(true);
    window.addEventListener(CONSENT_EVENT, showAlways);
    return () => window.removeEventListener(CONSENT_EVENT, showAlways);
  }, []);

  const choose = useCallback((value: string) => {
    try {
      localStorage.setItem(CONSENT_KEY, value);
    } catch {
      /* ignore */
    }
    setOpen(false);
  }, []);

  const closeWithoutChoosing = useCallback(() => setOpen(false), []);

  // Esc closes without auto-accepting.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeWithoutChoosing();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, closeWithoutChoosing]);

  // Simple focus trap while open.
  useEffect(() => {
    if (!open) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    const focusables = dialog.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    first?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    };
    dialog.addEventListener("keydown", onKeyDown);
    return () => dialog.removeEventListener("keydown", onKeyDown);
  }, [open]);

  if (!open) return null;

  return (
    <div
      ref={dialogRef}
      className="cookie-consent"
      role="dialog"
      aria-modal="true"
      aria-label="Cookie consent"
      aria-describedby="cookie-consent-text"
    >
      <div className="cookie-consent-head">
        <span className="cookie-consent-title">Your privacy</span>
      </div>
      <p id="cookie-consent-text" className="cookie-consent-text">
        We use a session cookie to keep you signed in. Optional, anonymous analytics (Google Analytics /
        Microsoft Clarity) are off until you accept them.
      </p>
      <div className="cookie-consent-actions">
        <button type="button" className="btn btn-primary" onClick={() => choose("all")}>
          Accept all
        </button>
        <button type="button" className="btn btn-secondary" onClick={() => choose("essential-only")}>
          Essential only
        </button>
      </div>
      <button type="button" className="cookie-consent-close" aria-label="Close" onClick={closeWithoutChoosing}>
        ×
      </button>
    </div>
  );
}
