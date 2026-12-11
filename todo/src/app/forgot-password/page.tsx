"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { Mail, CheckSquare, ArrowLeft, CircleCheck, ExternalLink } from "lucide-react";

export default function ForgotPasswordPage() {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    const result = await resetPassword(email);
    setIsLoading(false);

    if (result.error) {
      setError(result.error);
    } else {
      setSuccess(true);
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
            {success ? "Check your email" : "Reset password"}
          </h1>
          <p className="text-sm mt-1.5" style={{ color: "var(--text-3)" }}>
            {success ? "A reset link is on its way" : "Enter your email and we’ll send you a reset link"}
          </p>
        </div>

        <div
          className="auth-card rounded-2xl border"
          style={{ background: "var(--surface)", borderColor: "var(--border)", boxShadow: "var(--shadow-lg)" }}
        >
          {success ? (
            <div className="auth-form" role="status" aria-live="polite">
              <div className="flex items-start gap-3 rounded-xl border p-4" style={{ background: "var(--success-soft)", borderColor: "var(--success)", color: "var(--text)" }}>
                <CircleCheck className="mt-0.5 h-5 w-5 shrink-0" style={{ color: "var(--success)" }} />
                <div>
                  <p className="font-semibold">Reset link sent</p>
                  <p className="mt-1 text-sm" style={{ color: "var(--text-2)" }}>
                    We sent a password reset link to <strong>{email}</strong>. Open it and choose a new password. If it is not in your inbox, check your spam folder.
                  </p>
                </div>
              </div>
              <a href="https://mail.google.com/mail/u/0/" target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border px-4 text-sm font-semibold transition-colors hover:bg-[var(--surface-2)]" style={{ borderColor: "var(--border)", color: "var(--accent)" }}>
                Open Gmail <ExternalLink className="h-4 w-4" />
              </a>
              <Link href="/login" className="inline-flex items-center justify-center gap-2 text-sm font-semibold transition-colors hover:underline" style={{ color: "var(--accent)" }}>
                <ArrowLeft className="h-4 w-4" /> Back to sign in
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="auth-form">
              {error && (
                <div className="rounded-xl border p-4 text-sm" style={{ background: "var(--danger-soft)", borderColor: "rgba(217,72,95,.25)", color: "var(--danger)" }} role="alert">
                  {error}
                </div>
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

              <Button type="submit" className="w-full" isLoading={isLoading}>
                Send Reset Link
              </Button>
            </form>
          )}
        </div>

        <p className="auth-switch text-center text-sm" style={{ color: "var(--text-3)" }}>
          Remembered your password?{" "}
          <Link href="/login" className="font-semibold hover:underline transition-colors" style={{ color: "var(--accent)" }}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
