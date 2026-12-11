-- Store multiple URLs on each saved link while retaining url as the primary URL
-- for compatibility with existing saved-link consumers.
ALTER TABLE public.saved_links
  ADD COLUMN IF NOT EXISTS urls TEXT[] NOT NULL DEFAULT '{}';

UPDATE public.saved_links
SET urls = ARRAY[url]
WHERE cardinality(urls) = 0;
