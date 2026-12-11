-- API configs + saved links tables with per-user RLS policies and realtime
-- publication, mirroring the existing 'tasks' table pattern.

CREATE TABLE IF NOT EXISTS public.api_configs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  provider_name TEXT NOT NULL,
  name TEXT NOT NULL DEFAULT '',
  model_id TEXT NOT NULL DEFAULT '',
  api_key TEXT NOT NULL DEFAULT '',
  base_url TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.api_configs ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'api_configs' AND policyname = 'api_configs_select_own') THEN
    CREATE POLICY api_configs_select_own ON public.api_configs FOR SELECT USING (auth.uid() = user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'api_configs' AND policyname = 'api_configs_insert_own') THEN
    CREATE POLICY api_configs_insert_own ON public.api_configs FOR INSERT WITH CHECK (auth.uid() = user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'api_configs' AND policyname = 'api_configs_update_own') THEN
    CREATE POLICY api_configs_update_own ON public.api_configs FOR UPDATE USING (auth.uid() = user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'api_configs' AND policyname = 'api_configs_delete_own') THEN
    CREATE POLICY api_configs_delete_own ON public.api_configs FOR DELETE USING (auth.uid() = user_id);
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.saved_links (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  title TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  tags TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.saved_links ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'saved_links' AND policyname = 'saved_links_select_own') THEN
    CREATE POLICY saved_links_select_own ON public.saved_links FOR SELECT USING (auth.uid() = user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'saved_links' AND policyname = 'saved_links_insert_own') THEN
    CREATE POLICY saved_links_insert_own ON public.saved_links FOR INSERT WITH CHECK (auth.uid() = user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'saved_links' AND policyname = 'saved_links_update_own') THEN
    CREATE POLICY saved_links_update_own ON public.saved_links FOR UPDATE USING (auth.uid() = user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'saved_links' AND policyname = 'saved_links_delete_own') THEN
    CREATE POLICY saved_links_delete_own ON public.saved_links FOR DELETE USING (auth.uid() = user_id);
  END IF;
END $$;

-- Realtime publication (idempotent)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'api_configs') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.api_configs;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'saved_links') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.saved_links;
  END IF;
END $$;
