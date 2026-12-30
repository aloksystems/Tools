"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase/client";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { Mail, Lock, CheckSquare, Eye, EyeOff, CircleCheck, ExternalLink, Clock3 } from "lucide-react";

export default function RegisterPage() {
  const { signUp } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [confirmationEmail, setConfirmationEmail] = useState("");
  const [resending, setResending] = useState(false);
  const [resendMessage, setResendMessage] = useState("");
  const isRateLimited = error.toLowerCase().includes("temporarily unavailable");
  const [isLoading, setIsLoading] = useState(false);
  const submittingRef = useRef(false);

  const handleResend = async () => {
    if (!confirmationEmail || resending) return;
    setResending(true);
    setResendMessage("");
    const { error: resendError } = await supabase.auth.resend({
      type: "signup",
      email: confirmationEmail,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    setResending(false);
    setResendMessage(
      resendError
        ? `Could not resend: ${resendError.message}`
        : "A new confirmation link is on its way. Open it in the same browser you signed up with."
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setConfirmationEmail("");

    if (submittingRef.current) return;
    submittingRef.current = true;

    if (!email.trim()) {
      setError("Email is required.");
      submittingRef.current = false;
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      submittingRef.current = false;
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      submittingRef.current = false;
      return;
    }

    setIsLoading(true);
    const result = await signUp(email.trim(), password);
    setIsLoading(false);
    submittingRef.current = false;

    if (result.error) {
      setError(result.error);
    } else {
      setConfirmationEmail(email.trim());
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-shell">
        <div className="auth-heading text-center">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center"
              style={{
                background: "linear-gradient(135deg, #0d9488, #14b8a6)",
                boxShadow: "0 8px 24px -6px rgba(20,184,166,.5)",
              }}
            >
              <CheckSquare className="w-5 h-5 text-white" strokeWidth={2.5} />
            </div>
          </Link>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: "var(--text)" }}>
            {confirmationEmail ? "Check your email" : "Create account"}
          </h1>
          <p className="text-sm mt-1.5" style={{ color: "var(--text-3)" }}>
            {confirmationEmail ? "One last step to activate your account" : "Start managing your tasks today"}
          </p>
        </div>

        <div
          className="auth-card rounded-2xl border"
          style={{ background: "var(--surface)", borderColor: "var(--border)", boxShadow: "var(--shadow-lg)" }}
        >
          {confirmationEmail ? (
            <div className="auth-form" role="status" aria-live="polite">
              <div className="flex items-start gap-3 rounded-xl border p-4" style={{ background: "var(--success-soft)", borderColor: "var(--success)", color: "var(--text)" }}>
                <CircleCheck className="mt-0.5 h-5 w-5 shrink-0" style={{ color: "var(--success)" }} />
                <div>
                  <p className="font-semibold">Confirmation email sent</p>
                  <p className="mt-1 text-sm" style={{ color: "var(--text-2)" }}>We sent a confirmation link to <strong>{confirmationEmail}</strong>. Open the email and confirm your address before signing in. If it is not in your inbox, check your spam folder.</p>
                </div>
              </div>
              <a href="https://mail.google.com/mail/u/0/" target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border px-4 text-sm font-semibold transition-colors hover:bg-[var(--surface-2)]" style={{ borderColor: "var(--border)", color: "var(--accent)" }}>
                Open Gmail <ExternalLink className="h-4 w-4" />
              </a>
              <div className="flex flex-col gap-2">
                <Button type="button" variant="ghost" onClick={handleResend} isLoading={resending}>
                  Resend confirmation email
                </Button>
                {resendMessage && (
                  <p className="text-center text-xs" style={{ color: "var(--text-3)" }} role="status">
                    {resendMessage}
                  </p>
                )}
              </div>
              <p className="text-center text-sm" style={{ color: "var(--text-3)" }}>After confirming, you can sign in to your account.</p>
            </div>
          ) : <form onSubmit={handleSubmit} className="auth-form">
            {error && (
              isRateLimited ? (
                <div className="signup-rate-limit" role="alert">
                  <span className="signup-rate-limit-icon"><Clock3 className="h-5 w-5" /></span>
                  <div>
                    <p className="signup-rate-limit-title">Signup temporarily unavailable</p>
                    <p className="signup-rate-limit-text text-sm">{error.replace(/^signup is temporarily unavailable\.?\s*/i, "")}</p>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border p-4 text-sm" style={{ background: "var(--danger-soft)", borderColor: "rgba(217,72,95,.25)", color: "var(--danger)" }} role="alert">
                  {error}
                </div>
              )
            )}

            <Input
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              leftIcon={<Mail className="w-4 h-4" />}
              required
              autoComplete="email"
            />

            <div className="password-field">
              <Input
                label="Password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                leftIcon={<Lock className="w-4 h-4" />}
                required
                autoComplete="new-password"
              />
              <button type="button" className="password-toggle" onClick={() => setShowPassword((show) => !show)} aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword}>
                {showPassword ? <EyeOff /> : <Eye />}
              </button>
            </div>

            <div className="password-field">
              <Input
                label="Confirm Password"
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm your password"
                leftIcon={<Lock className="w-4 h-4" />}
                required
                autoComplete="new-password"
              />
              <button type="button" className="password-toggle" onClick={() => setShowConfirmPassword((show) => !show)} aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"} aria-pressed={showConfirmPassword}>
                {showConfirmPassword ? <EyeOff /> : <Eye />}
              </button>
            </div>

            <Button type="submit" className="w-full" isLoading={isLoading}>
              Create Account
            </Button>
          </form>}
        </div>

        <p className="auth-switch text-center text-sm" style={{ color: "var(--text-3)" }}>
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold hover:underline transition-colors"
            style={{ color: "var(--accent)" }}
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
