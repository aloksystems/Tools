"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { supabase } from "@/lib/supabase/client";
import { EnvVar, EnvVarFormData } from "@/types/envVar";
import { useAuth } from "@/context/AuthContext";

export function useEnvVars() {
  const { user } = useAuth();
  const [vars, setVars] = useState<EnvVar[]>([]);
  const [loading, setLoading] = useState(() => !user);
  const [error, setError] = useState<string | null>(null);
  const fetchIdRef = useRef(0);

  const fetchVars = useCallback(async () => {
    if (!user) return;
    const currentFetchId = ++fetchIdRef.current;
    setLoading(true);
    const { data, error } = await supabase
      .from("env_vars")
      .select("*")
      .eq("user_id", user.id)
      .order("project_name", { ascending: true })
      .order("key", { ascending: true });

    if (currentFetchId !== fetchIdRef.current) return;

    if (error) {
      setError(error.message);
    } else {
      setVars(data as EnvVar[]);
      setError(null);
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    if (user) {
      void fetchVars(); // eslint-disable-line react-hooks/set-state-in-effect
    }
  }, [user, fetchVars]);

  useEffect(() => {
    if (!user) return;

    const topic = `env-vars-changes-${globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2)}`;
    const channel = supabase
      .channel(topic)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "env_vars", filter: `user_id=eq.${user.id}` },
        () => fetchVars()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, fetchVars]);

  const createVar = useCallback(
    async (formData: EnvVarFormData): Promise<{ error: string } | { id: string }> => {
      if (!user) return { error: "Not authenticated" };
      const { data, error } = await supabase
        .from("env_vars")
        .insert({
          user_id: user.id,
          project_name: formData.project_name,
          key: formData.key,
          value: formData.value,
          is_secret: formData.is_secret,
        })
        .select("*")
        .single();

      if (error) return { error: error.message };
      setVars((prev) => [data as EnvVar, ...prev]);
      return { id: data.id as string };
    },
    [user]
  );

  const updateVar = useCallback(
    async (id: string, updates: Partial<EnvVar>) => {
      if (!user) return { error: "Not authenticated" };
      const { error } = await supabase
        .from("env_vars")
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq("id", id)
        .eq("user_id", user.id);

      if (error) return { error: error.message };
      setVars((prev) =>
        prev.map((v) =>
          v.id === id ? { ...v, ...updates, updated_at: new Date().toISOString() } : v
        )
      );
      return {};
    },
    [user]
  );

  const deleteVar = useCallback(
    async (id: string) => {
      if (!user) return { error: "Not authenticated" };
      const { error } = await supabase
        .from("env_vars")
        .delete()
        .eq("id", id)
        .eq("user_id", user.id);

      if (error) return { error: error.message };
      setVars((prev) => prev.filter((v) => v.id !== id));
      return {};
    },
    [user]
  );

  return {
    vars,
    loading,
    error,
    createVar,
    updateVar,
    deleteVar,
  };
}
