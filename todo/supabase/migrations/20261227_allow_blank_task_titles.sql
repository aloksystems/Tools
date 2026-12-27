ALTER TABLE public.tasks
  DROP CONSTRAINT IF EXISTS tasks_title_check,
  ADD CONSTRAINT tasks_title_length_check CHECK (char_length(title) <= 200);

ALTER TABLE public.subtasks
  DROP CONSTRAINT IF EXISTS subtasks_title_check,
  ADD CONSTRAINT subtasks_title_length_check CHECK (char_length(title) <= 200);
