-- Bookmarks, credentials vault, env variables, and prompt library tables with
-- per-user RLS policies and realtime publication (mirroring the tasks pattern).
-- Also adds a `path` column to api_configs (clickable URL field replacing the label).

-- 1) api_configs: add `path` column (clickable URL / path)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'api_configs' AND column_name = 'path') THEN
    ALTER TABLE public.api_configs ADD COLUMN path TEXT NOT NULL DEFAULT '';
  END IF;

  -- Preserve values created before the label field was renamed to path.
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'api_configs' AND column_name = 'name')
     AND EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'api_configs' AND column_name = 'path') THEN
    UPDATE public.api_configs
    SET path = name
    WHERE path = '' AND name <> '';
  END IF;
END $$;

-- 2) bookmarks
CREATE TABLE IF NOT EXISTS public.bookmarks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  title TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  tags TEXT[] NOT NULL DEFAULT '{}',
  is_read BOOLEAN NOT NULL DEFAULT false,
  reading_time INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.bookmarks ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'bookmarks' AND policyname = 'bookmarks_select_own') THEN
    CREATE POLICY bookmarks_select_own ON public.bookmarks FOR SELECT USING (auth.uid() = user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'bookmarks' AND policyname = 'bookmarks_insert_own') THEN
    CREATE POLICY bookmarks_insert_own ON public.bookmarks FOR INSERT WITH CHECK (auth.uid() = user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'bookmarks' AND policyname = 'bookmarks_update_own') THEN
    CREATE POLICY bookmarks_update_own ON public.bookmarks FOR UPDATE USING (auth.uid() = user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'bookmarks' AND policyname = 'bookmarks_delete_own') THEN
    CREATE POLICY bookmarks_delete_own ON public.bookmarks FOR DELETE USING (auth.uid() = user_id);
  END IF;
END $$;

-- 3) credentials vault (values stored encrypted client-side via Web Crypto)
CREATE TABLE IF NOT EXISTS public.credentials (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  service TEXT NOT NULL,
  username TEXT NOT NULL DEFAULT '',
  encrypted_password TEXT NOT NULL DEFAULT '',
  iv TEXT NOT NULL DEFAULT '',
  url TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.credentials ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'credentials' AND policyname = 'credentials_select_own') THEN
    CREATE POLICY credentials_select_own ON public.credentials FOR SELECT USING (auth.uid() = user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'credentials' AND policyname = 'credentials_insert_own') THEN
    CREATE POLICY credentials_insert_own ON public.credentials FOR INSERT WITH CHECK (auth.uid() = user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'credentials' AND policyname = 'credentials_update_own') THEN
    CREATE POLICY credentials_update_own ON public.credentials FOR UPDATE USING (auth.uid() = user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'credentials' AND policyname = 'credentials_delete_own') THEN
    CREATE POLICY credentials_delete_own ON public.credentials FOR DELETE USING (auth.uid() = user_id);
  END IF;
END $$;

-- 4) environment variables
CREATE TABLE IF NOT EXISTS public.env_vars (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  project_name TEXT NOT NULL,
  key TEXT NOT NULL,
  value TEXT NOT NULL DEFAULT '',
  is_secret BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.env_vars ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'env_vars' AND policyname = 'env_vars_select_own') THEN
    CREATE POLICY env_vars_select_own ON public.env_vars FOR SELECT USING (auth.uid() = user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'env_vars' AND policyname = 'env_vars_insert_own') THEN
    CREATE POLICY env_vars_insert_own ON public.env_vars FOR INSERT WITH CHECK (auth.uid() = user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'env_vars' AND policyname = 'env_vars_update_own') THEN
    CREATE POLICY env_vars_update_own ON public.env_vars FOR UPDATE USING (auth.uid() = user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'env_vars' AND policyname = 'env_vars_delete_own') THEN
    CREATE POLICY env_vars_delete_own ON public.env_vars FOR DELETE USING (auth.uid() = user_id);
  END IF;
END $$;

-- 5) prompt library
CREATE TABLE IF NOT EXISTS public.prompts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT '',
  is_favorite BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.prompts ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'prompts' AND policyname = 'prompts_select_own') THEN
    CREATE POLICY prompts_select_own ON public.prompts FOR SELECT USING (auth.uid() = user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'prompts' AND policyname = 'prompts_insert_own') THEN
    CREATE POLICY prompts_insert_own ON public.prompts FOR INSERT WITH CHECK (auth.uid() = user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'prompts' AND policyname = 'prompts_update_own') THEN
    CREATE POLICY prompts_update_own ON public.prompts FOR UPDATE USING (auth.uid() = user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'prompts' AND policyname = 'prompts_delete_own') THEN
    CREATE POLICY prompts_delete_own ON public.prompts FOR DELETE USING (auth.uid() = user_id);
  END IF;
END $$;

-- Realtime publication (idempotent)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'bookmarks') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.bookmarks;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'credentials') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.credentials;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'env_vars') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.env_vars;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'prompts') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.prompts;
  END IF;
END $$;
