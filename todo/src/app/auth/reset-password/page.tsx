"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { Lock, CheckSquare, ArrowLeft, Eye, EyeOff, CircleCheck } from "lucide-react";

export default function ResetPasswordPage() {
  const { updatePassword } = useAuth();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setIsLoading(true);
    const result = await updatePassword(password);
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
            {success ? "All set" : "New password"}
          </h1>
          <p className="text-sm mt-1.5" style={{ color: "var(--text-3)" }}>
            {success ? "Your password has been updated" : "Enter your new password below"}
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
                  <p className="font-semibold">Password updated</p>
                  <p className="mt-1 text-sm" style={{ color: "var(--text-2)" }}>You can now sign in with your new password.</p>
                </div>
              </div>
              <Link href="/inbox" className="inline-flex items-center justify-center gap-2 text-sm font-semibold transition-colors hover:underline" style={{ color: "var(--accent)" }}>
                <ArrowLeft className="h-4 w-4" /> Go to dashboard
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="auth-form">
              {error && (
                <div className="rounded-xl border p-4 text-sm" style={{ background: "var(--danger-soft)", borderColor: "rgba(217,72,95,.25)", color: "var(--danger)" }} role="alert">
                  {error}
                </div>
              )}

              <div className="password-field">
                <Input
                  label="New Password"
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
                Update Password
              </Button>
            </form>
          )}
        </div>

        <p className="auth-switch text-center text-sm" style={{ color: "var(--text-3)" }}>
          <Link href="/login" className="font-semibold hover:underline transition-colors" style={{ color: "var(--accent)" }}>
            Back to sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
