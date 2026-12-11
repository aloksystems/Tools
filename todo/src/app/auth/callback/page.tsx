"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";

export default function AuthCallbackPage() {
  const router = useRouter();

  useEffect(() => {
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
  }, [router]);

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
