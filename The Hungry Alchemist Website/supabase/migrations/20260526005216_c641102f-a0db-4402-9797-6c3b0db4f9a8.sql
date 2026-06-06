ALTER TABLE public.recipe_steps ADD COLUMN image_url TEXT;

CREATE TABLE public.recipe_seasonings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  recipe_id UUID NOT NULL REFERENCES public.recipes(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  quantity TEXT,
  unit TEXT,
  position INTEGER NOT NULL DEFAULT 0
);

ALTER TABLE public.recipe_seasonings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Seasonings are viewable by everyone"
ON public.recipe_seasonings FOR SELECT USING (true);

CREATE POLICY "Recipe owner or admin manages seasonings"
ON public.recipe_seasonings FOR ALL
USING (EXISTS (SELECT 1 FROM public.recipes r WHERE r.id = recipe_seasonings.recipe_id AND (r.author_id = auth.uid() OR public.has_role(auth.uid(), 'admin'::app_role))))
WITH CHECK (EXISTS (SELECT 1 FROM public.recipes r WHERE r.id = recipe_seasonings.recipe_id AND (r.author_id = auth.uid() OR public.has_role(auth.uid(), 'admin'::app_role))));