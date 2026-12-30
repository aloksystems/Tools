"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { supabase } from "@/lib/supabase/client";
import { Prompt, PromptFormData } from "@/types/prompt";
import { useAuth } from "@/context/AuthContext";

export function usePrompts() {
  const { user } = useAuth();
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [loading, setLoading] = useState(() => !user);
  const [error, setError] = useState<string | null>(null);
  const fetchIdRef = useRef(0);

  const fetchPrompts = useCallback(async () => {
    if (!user) return;
    const currentFetchId = ++fetchIdRef.current;
    setLoading(true);
    const { data, error } = await supabase
      .from("prompts")
      .select("*")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false });

    if (currentFetchId !== fetchIdRef.current) return;

    if (error) {
      setError(error.message);
    } else {
      setPrompts(data as Prompt[]);
      setError(null);
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    if (user) {
      void fetchPrompts(); // eslint-disable-line react-hooks/set-state-in-effect
    }
  }, [user, fetchPrompts]);

  useEffect(() => {
    if (!user) return;

    const topic = `prompts-changes-${globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2)}`;
    const channel = supabase
      .channel(topic)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "prompts", filter: `user_id=eq.${user.id}` },
        () => fetchPrompts()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, fetchPrompts]);

  const createPrompt = useCallback(
    async (formData: PromptFormData): Promise<{ error: string } | { id: string }> => {
      if (!user) return { error: "Not authenticated" };
      const { data, error } = await supabase
        .from("prompts")
        .insert({
          user_id: user.id,
          title: formData.title,
          content: formData.content,
          category: formData.category,
          is_favorite: formData.is_favorite,
        })
        .select("*")
        .single();

      if (error) return { error: error.message };
      setPrompts((prev) => [data as Prompt, ...prev]);
      return { id: data.id as string };
    },
    [user]
  );

  const updatePrompt = useCallback(
    async (id: string, updates: Partial<Prompt>) => {
      if (!user) return { error: "Not authenticated" };
      const updated_at = new Date().toISOString();
      const { data, error } = await supabase
        .from("prompts")
        .update({ ...updates, updated_at })
        .eq("id", id)
        .eq("user_id", user.id)
        .select("*")
        .single();

      if (error) return { error: error.message };

      const saved = data as Prompt;
      setPrompts((prev) => [saved, ...prev.filter((p) => p.id !== id)]);
      return {};
    },
    [user]
  );

  const deletePrompt = useCallback(
    async (id: string) => {
      if (!user) return { error: "Not authenticated" };
      const { error } = await supabase
        .from("prompts")
        .delete()
        .eq("id", id)
        .eq("user_id", user.id);

      if (error) return { error: error.message };
      setPrompts((prev) => prev.filter((p) => p.id !== id));
      return {};
    },
    [user]
  );

  return {
    prompts,
    loading,
    error,
    createPrompt,
    updatePrompt,
    deletePrompt,
  };
}
