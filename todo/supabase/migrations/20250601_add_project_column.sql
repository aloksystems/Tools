-- Add an optional project column to tasks so Projects can persist.
-- Run this in the Supabase SQL editor (or via `supabase db push`).
ALTER TABLE public.tasks
  ADD COLUMN IF NOT EXISTS project TEXT;
