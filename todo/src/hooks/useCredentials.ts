"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { supabase } from "@/lib/supabase/client";
import { Credential, CredentialInsert } from "@/types/credential";
import { useAuth } from "@/context/AuthContext";

export function useCredentials() {
  const { user } = useAuth();
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [loading, setLoading] = useState(() => !user);
  const [error, setError] = useState<string | null>(null);
  const fetchIdRef = useRef(0);

  const fetchCredentials = useCallback(async () => {
    if (!user) return;
    const currentFetchId = ++fetchIdRef.current;
    setLoading(true);
    const { data, error } = await supabase
      .from("credentials")
      .select("*")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false });

    if (currentFetchId !== fetchIdRef.current) return;

    if (error) {
      setError(error.message);
    } else {
      setCredentials(data as Credential[]);
      setError(null);
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    if (user) {
      void fetchCredentials(); // eslint-disable-line react-hooks/set-state-in-effect
    }
  }, [user, fetchCredentials]);

  useEffect(() => {
    if (!user) return;

    const topic = `credentials-changes-${globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2)}`;
    const channel = supabase
      .channel(topic)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "credentials", filter: `user_id=eq.${user.id}` },
        () => fetchCredentials()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, fetchCredentials]);

  const createCredential = useCallback(
    async (insert: CredentialInsert): Promise<{ error: string } | { id: string }> => {
      if (!user) return { error: "Not authenticated" };
      const { data, error } = await supabase
        .from("credentials")
        .insert({ user_id: user.id, ...insert })
        .select("*")
        .single();

      if (error) return { error: error.message };
      setCredentials((prev) => [data as Credential, ...prev]);
      return { id: data.id as string };
    },
    [user]
  );

  const updateCredential = useCallback(
    async (id: string, updates: Partial<Credential>) => {
      if (!user) return { error: "Not authenticated" };
      const updated_at = new Date().toISOString();
      const { data, error } = await supabase
        .from("credentials")
        .update({ ...updates, updated_at })
        .eq("id", id)
        .eq("user_id", user.id)
        .select("*")
        .single();

      if (error) return { error: error.message };

      const saved = data as Credential;
      setCredentials((prev) => [saved, ...prev.filter((c) => c.id !== id)]);
      return {};
    },
    [user]
  );

  const deleteCredential = useCallback(
    async (id: string) => {
      if (!user) return { error: "Not authenticated" };
      const { error } = await supabase
        .from("credentials")
        .delete()
        .eq("id", id)
        .eq("user_id", user.id);

      if (error) return { error: error.message };
      setCredentials((prev) => prev.filter((c) => c.id !== id));
      return {};
    },
    [user]
  );

  return {
    credentials,
    loading,
    error,
    createCredential,
    updateCredential,
    deleteCredential,
  };
}
