"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { Mail, Lock, CheckSquare, Eye, EyeOff, CircleCheck, ExternalLink } from "lucide-react";

export default function LoginPage() {
  const { signIn } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [needsConfirmation, setNeedsConfirmation] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const submittingRef = useRef(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setNeedsConfirmation(false);

    if (submittingRef.current) return;
    submittingRef.current = true;

    if (!email.trim()) {
      setError("Email is required.");
      submittingRef.current = false;
      return;
    }

    setIsLoading(true);
    const result = await signIn(email.trim(), password);
    setIsLoading(false);
    submittingRef.current = false;

    if (result.error) {
      setError(result.error);
      setNeedsConfirmation(result.error.toLowerCase().includes("email not confirmed"));
    } else {
      router.replace("/inbox");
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
            Welcome back
          </h1>
          <p className="text-sm mt-1.5" style={{ color: "var(--text-3)" }}>
            Sign in to manage your tasks
          </p>
        </div>

        <div
          className="auth-card rounded-2xl border"
          style={{ background: "var(--surface)", borderColor: "var(--border)", boxShadow: "var(--shadow-lg)" }}
        >
          <form onSubmit={handleSubmit} className="auth-form">
            {error && !needsConfirmation && (
              <div
                className="p-3 rounded-lg text-sm"
                style={{
                  background: "var(--danger-soft)",
                  border: "1px solid rgba(217,72,95,.25)",
                  color: "var(--danger)",
                }}
              >
                {error}
              </div>
            )}

            {needsConfirmation && (
              <div className="auth-confirm" role="alert">
                <span className="auth-confirm-icon"><CircleCheck className="h-5 w-5" /></span>
                <div className="min-w-0">
                  <p className="auth-confirm-title">Confirm your email to continue</p>
                  <p className="auth-confirm-text text-sm">Open the confirmation email we sent you, then return here to sign in. Check your spam folder if you cannot find it.</p>
                  <div className="auth-confirm-actions">
                    <a href="https://mail.google.com/mail/u/0/" target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border px-4 text-sm font-semibold transition-colors hover:bg-[var(--surface-2)]" style={{ borderColor: "var(--border)", color: "var(--accent)" }}>
                      Open Gmail <ExternalLink className="h-4 w-4" />
                    </a>
                  </div>
                </div>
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

            <div className="password-field">
              <Input
                label="Password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                leftIcon={<Lock className="w-4 h-4" />}
                required
                autoComplete="current-password"
              />
              <button type="button" className="password-toggle" onClick={() => setShowPassword((show) => !show)} aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword}>
                {showPassword ? <EyeOff /> : <Eye />}
              </button>
            </div>

            <div className="flex justify-end">
              <Link
                href="/forgot-password"
                className="text-sm font-medium hover:underline transition-colors"
                style={{ color: "var(--accent)" }}
              >
                Forgot password?
              </Link>
            </div>

            <Button type="submit" className="w-full" isLoading={isLoading}>
              Sign In
            </Button>
          </form>
        </div>

        <p className="auth-switch text-center text-sm" style={{ color: "var(--text-3)" }}>
          Don&apos;t have an account?{" "}
          <Link
            href="/register"
            className="font-semibold hover:underline transition-colors"
            style={{ color: "var(--accent)" }}
          >
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}
