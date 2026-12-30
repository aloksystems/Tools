"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { supabase } from "@/lib/supabase/client";
import { ApiConfig, ApiConfigFormData } from "@/types/apiConfig";
import { useAuth } from "@/context/AuthContext";

export function useApiConfigs() {
  const { user } = useAuth();
  const [configs, setConfigs] = useState<ApiConfig[]>([]);
  const [loading, setLoading] = useState(() => !user);
  const [error, setError] = useState<string | null>(null);
  const fetchIdRef = useRef(0);

  const fetchConfigs = useCallback(async () => {
    if (!user) return;
    const currentFetchId = ++fetchIdRef.current;
    setLoading(true);
    const { data, error } = await supabase
      .from("api_configs")
      .select("*")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false });

    if (currentFetchId !== fetchIdRef.current) return;

    if (error) {
      setError(error.message);
    } else {
      setConfigs(data as ApiConfig[]);
      setError(null);
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    if (user) {
      void fetchConfigs(); // eslint-disable-line react-hooks/set-state-in-effect
    }
  }, [user, fetchConfigs]);

  useEffect(() => {
    if (!user) return;

    const topic = `api-configs-changes-${globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2)}`;
    const channel = supabase
      .channel(topic)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "api_configs", filter: `user_id=eq.${user.id}` },
        () => fetchConfigs()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, fetchConfigs]);

  const createConfig = useCallback(
    async (formData: ApiConfigFormData): Promise<{ error: string } | { id: string }> => {
      if (!user) return { error: "Not authenticated" };
      const { data, error } = await supabase
        .from("api_configs")
        .insert({
          user_id: user.id,
          provider_name: formData.provider_name,
          path: formData.path,
          model_id: formData.model_id,
          api_key: formData.api_key,
          base_url: formData.base_url,
        })
        .select("*")
        .single();

      if (error) return { error: error.message };
      setConfigs((prev) => [data as ApiConfig, ...prev]);
      return { id: data.id as string };
    },
    [user]
  );

  const updateConfig = useCallback(
    async (id: string, updates: Partial<ApiConfig>) => {
      if (!user) return { error: "Not authenticated" };
      const updated_at = new Date().toISOString();
      const { data, error } = await supabase
        .from("api_configs")
        .update({ ...updates, updated_at })
        .eq("id", id)
        .eq("user_id", user.id)
        .select("*")
        .single();

      if (error) return { error: error.message };

      const saved = data as ApiConfig;
      setConfigs((prev) => [saved, ...prev.filter((c) => c.id !== id)]);
      return {};
    },
    [user]
  );

  const deleteConfig = useCallback(
    async (id: string) => {
      if (!user) return { error: "Not authenticated" };
      const { error } = await supabase
        .from("api_configs")
        .delete()
        .eq("id", id)
        .eq("user_id", user.id);

      if (error) return { error: error.message };
      setConfigs((prev) => prev.filter((c) => c.id !== id));
      return {};
    },
    [user]
  );

  return {
    configs,
    loading,
    error,
    createConfig,
    updateConfig,
    deleteConfig,
  };
}
