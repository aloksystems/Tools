"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";

/** Reads the Supabase error payload that arrives in the URL hash. */
function readHashError(): string {
  if (typeof window === "undefined") return "";
  const hash = window.location.hash.startsWith("#")
    ? window.location.hash.slice(1)
    : window.location.hash;
  const params = new URLSearchParams(hash);
  const errorCode = params.get("error_code") ?? params.get("error");
  if (!errorCode) return "";
  if (errorCode === "otp_expired") {
    return "This confirmation link has already been used or has expired. Sign in, or request a new link.";
  }
  return params.get("error_description")?.replace(/\+/g, " ") ?? "We could not verify this link.";
}

export default function AuthCallbackPage() {
  const router = useRouter();
  const [errorMessage] = useState(readHashError);

  useEffect(() => {
    if (errorMessage) return;

    let handled = false;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (handled) return;
      handled = true;
      if (session) {
        router.replace("/inbox");
      } else {
        router.replace("/login");
      }
    });
    return () => subscription.unsubscribe();
  }, [router, errorMessage]);

  if (errorMessage) {
    return (
      <div className="auth-page">
        <div className="auth-shell text-center">
          <h1 className="auth-confirm-title">Link expired</h1>
          <p className="auth-confirm-text text-sm">{errorMessage}</p>
          <div className="auth-confirm-actions" style={{ justifyContent: "center" }}>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => router.replace("/login")}>
              Go to sign in
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-shell text-center">
        <div
          className="w-11 h-11 rounded-full border-[3px] border-t-transparent animate-spin mx-auto mb-5"
          style={{ borderColor: "var(--accent)", borderTopColor: "transparent" }}
          role="status"
          aria-label="Verifying your account"
        />
        <p className="text-sm" style={{ color: "var(--text-2)" }}>Verifying your account...</p>
      </div>
    </div>
  );
}
