-- Add explicit display order (position) to categories
ALTER TABLE public.categories
  ADD COLUMN IF NOT EXISTS position integer NOT NULL DEFAULT 0;

CREATE INDEX IF NOT EXISTS idx_categories_position
  ON public.categories (position ASC, created_at ASC);
