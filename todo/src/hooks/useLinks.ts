"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { supabase } from "@/lib/supabase/client";
import { SavedLink, LinkFormData } from "@/types/link";
import { useAuth } from "@/context/AuthContext";

export function useLinks() {
  const { user } = useAuth();
  const [links, setLinks] = useState<SavedLink[]>([]);
  const [loading, setLoading] = useState(() => !user);
  const [error, setError] = useState<string | null>(null);
  const fetchIdRef = useRef(0);

  const fetchLinks = useCallback(async () => {
    if (!user) return;
    const currentFetchId = ++fetchIdRef.current;
    setLoading(true);
    const { data, error } = await supabase
      .from("saved_links")
      .select("*")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false });

    if (currentFetchId !== fetchIdRef.current) return;

    if (error) {
      setError(error.message);
    } else {
      setLinks(data as SavedLink[]);
      setError(null);
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    if (user) {
      void fetchLinks(); // eslint-disable-line react-hooks/set-state-in-effect
    }
  }, [user, fetchLinks]);

  useEffect(() => {
    if (!user) return;

    const topic = `saved-links-changes-${globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2)}`;
    const channel = supabase
      .channel(topic)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "saved_links", filter: `user_id=eq.${user.id}` },
        () => fetchLinks()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, fetchLinks]);

  const createLink = useCallback(
    async (formData: LinkFormData): Promise<{ error: string } | { id: string }> => {
      if (!user) return { error: "Not authenticated" };
      const { data, error } = await supabase
        .from("saved_links")
        .insert({
          user_id: user.id,
          url: formData.urls[0] ?? "",
          urls: formData.urls,
          title: formData.title,
          description: formData.description,
          tags: formData.tags,
        })
        .select("*")
        .single();

      if (error) return { error: error.message };
      setLinks((prev) => [data as SavedLink, ...prev]);
      return { id: data.id as string };
    },
    [user]
  );

  const updateLink = useCallback(
    async (id: string, updates: Partial<SavedLink>) => {
      if (!user) return { error: "Not authenticated" };
      const updated_at = new Date().toISOString();
      const { data, error } = await supabase
        .from("saved_links")
        .update({ ...updates, updated_at })
        .eq("id", id)
        .eq("user_id", user.id)
        .select("*")
        .single();

      if (error) return { error: error.message };

      const saved = data as SavedLink;
      setLinks((prev) => [saved, ...prev.filter((l) => l.id !== id)]);
      return {};
    },
    [user]
  );

  const deleteLink = useCallback(
    async (id: string) => {
      if (!user) return { error: "Not authenticated" };
      const { error } = await supabase
        .from("saved_links")
        .delete()
        .eq("id", id)
        .eq("user_id", user.id);

      if (error) return { error: error.message };
      setLinks((prev) => prev.filter((l) => l.id !== id));
      return {};
    },
    [user]
  );

  return {
    links,
    loading,
    error,
    createLink,
    updateLink,
    deleteLink,
  };
}
