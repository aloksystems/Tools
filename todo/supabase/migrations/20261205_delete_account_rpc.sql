-- Self-service account deletion.
-- SECURITY DEFINER so the function runs with the table owner's privileges,
-- bypassing RLS on auth.users. Deleting the auth.users row cascades to all
-- owned data (tasks, subtasks, saved_links, credentials, env_vars, prompts,
-- api_configs) via their FOREIGN KEY ... ON DELETE CASCADE.

CREATE OR REPLACE FUNCTION public.delete_user()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM auth.users WHERE id = auth.uid();
END;
$$;

REVOKE ALL ON FUNCTION public.delete_user() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.delete_user() TO authenticated;
