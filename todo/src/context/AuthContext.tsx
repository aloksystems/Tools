"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  ReactNode,
} from "react";
import { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase/client";

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signUp: (email: string, password: string) => Promise<{ error?: string }>;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signOut: () => Promise<{ error?: string }>;
  signOutAll: () => Promise<{ error?: string }>;
  deleteUser: () => Promise<{ error?: string }>;
  resetPassword: (email: string) => Promise<{ error?: string }>;
  updatePassword: (password: string) => Promise<{ error?: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    let receivedAuthEvent = false;

    void (async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!mounted || receivedAuthEvent) return;
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);
      } catch {
        if (!mounted || receivedAuthEvent) return;
        setSession(null);
        setUser(null);
        setLoading(false);
      }
    })();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      receivedAuthEvent = true;
      setSession((prev) => {
        if (prev?.access_token === session?.access_token) return prev;
        return session;
      });
      setUser((prev) => {
        const next = session?.user ?? null;
        if (prev?.id === next?.id) return prev;
        return next;
      });
      setLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signUp = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) {
      if (error.message.includes("already registered"))
        return { error: "An account with this email already exists." };
      if (error.status === 429 || error.message.includes("rate limit"))
        return {
          error: "Signup is temporarily unavailable. Please try again in a few minutes.",
        };
      if (error.message.toLowerCase().includes("email") && error.message.toLowerCase().includes("invalid"))
        return { error: "Please enter a valid email address." };
      return { error: error.message };
    }
    return {};
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) {
      if (error.message.includes("Invalid login"))
        return { error: "Invalid email or password." };
      if (error.status === 429 || error.message.includes("rate limit"))
        return {
          error:
            "Too many login attempts. Please wait a few minutes before trying again.",
        };
      return { error: error.message };
    }
    return {};
  }, []);

  const signOut = useCallback(async () => {
    const { error } = await supabase.auth.signOut();
    return error ? { error: error.message } : {};
  }, []);

  const signOutAll = useCallback(async () => {
    const { error } = await supabase.auth.signOut({ scope: "global" });
    return error ? { error: error.message } : {};
  }, []);

  const deleteUser = useCallback(async () => {
    const { error } = await supabase.rpc("delete_user");
    if (error) return { error: error.message };
    // Clear the local session after the account is gone.
    await supabase.auth.signOut();
    return {};
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/reset-password`,
    });
    if (error) return { error: error.message };
    return {};
  }, []);

  const updatePassword = useCallback(async (password: string) => {
    const { error } = await supabase.auth.updateUser({ password });
    if (error) return { error: error.message };
    return {};
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        signUp,
        signIn,
        signOut,
        signOutAll,
        deleteUser,
        resetPassword,
        updatePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
