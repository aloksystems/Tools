"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import CookieSettingsLink from "@/components/ui/CookieSettingsLink";
import {
  ArrowRight,
  Check,
  CheckSquare,
  Circle,
  Clock3,
  Plus,
  Sparkles,
} from "lucide-react";

export default function HomePage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) router.replace("/inbox");
  }, [user, loading, router]);

  if (loading) return null;

  return (
    <main className="landing-page">
      <div className="landing-glow landing-glow-one" aria-hidden="true" />
      <div className="landing-glow landing-glow-two" aria-hidden="true" />

      <header className="landing-header">
        <Link href="/" className="landing-brand" aria-label="Task Manager home">
          <span className="landing-brand-mark"><CheckSquare size={19} strokeWidth={2.4} /></span>
          <span>Task Manager<span className="landing-brand-period">.</span></span>
        </Link>
        <div className="landing-header-actions">
          <span className="landing-header-prompt">Already have an account?</span>
          <Link href="/login" className="landing-signin">Sign in <ArrowRight size={15} /></Link>
        </div>
      </header>

      <section className="landing-hero">
        <div className="landing-copy">
          <div className="landing-eyebrow"><Sparkles size={14} /> YOUR DAY, IN GOOD ORDER</div>
          <h1>Task Manager.<br /><span>Excellent execution.</span></h1>
          <p className="landing-description">
            A calmer way to get things done. Keep your tasks clear, your focus on what matters, and your day moving forward.
          </p>

          <div className="landing-cta-row">
            <Link href="/register" className="landing-primary-cta">
              Get started <ArrowRight size={17} />
            </Link>
            <Link href="/login" className="landing-secondary-cta">I already have an account</Link>
          </div>
          <div className="landing-reassurance"><Check size={14} /> Free to use <span /> No clutter, just your tasks</div>
        </div>

        <div className="landing-preview-wrap" aria-label="Preview of the Task Manager task list">
          <div className="landing-preview-orbit landing-preview-orbit-one" />
          <div className="landing-preview-orbit landing-preview-orbit-two" />
          <div className="landing-preview-card">
            <div className="preview-topbar">
              <div className="preview-window-dots"><i /><i /><i /></div>
              <span>YOUR SPACE</span>
              <button type="button" aria-label="Add a task"><Plus size={16} /></button>
            </div>
            <div className="preview-content">
              <div className="preview-greeting">Good morning <span>☀️</span></div>
              <div className="preview-subtitle">A little progress goes a long way.</div>
              <div className="preview-date">TODAY <span>3 TASKS</span></div>
              <div className="preview-task preview-task-done">
                <span className="preview-checkbox preview-checkbox-done"><Check size={12} /></span>
                <span className="preview-task-label">Review this week&apos;s priorities</span>
                <span className="preview-task-time">9:00</span>
              </div>
              <div className="preview-task">
                <span className="preview-checkbox"><Circle size={17} /></span>
                <span className="preview-task-label">Send the project update</span>
                <span className="preview-task-time">11:30</span>
              </div>
              <div className="preview-task">
                <span className="preview-checkbox"><Circle size={17} /></span>
                <span className="preview-task-label">Take a proper lunch break</span>
                <span className="preview-task-time"><Clock3 size={13} /></span>
              </div>
              <div className="preview-add-task"><Plus size={15} /> Add a task</div>
            </div>
            <div className="preview-footer"><span><span className="preview-live-dot" /> Looking good</span><span>1 of 3 complete</span></div>
          </div>
          <div className="preview-float-note"><span className="preview-float-icon"><Check size={15} /></span><span><strong>One thing at a time</strong><small>You&apos;re making progress</small></span></div>
        </div>
      </section>

      <footer className="landing-footer">
        <span>Make room for what matters.</span>
        <span className="landing-footer-links">
          <Link href="/privacy">Privacy</Link>
          <span className="landing-footer-mark" />
          <Link href="/terms">Terms</Link>
          <span className="landing-footer-mark" />
          <CookieSettingsLink />
        </span>
      </footer>
    </main>
  );
}
