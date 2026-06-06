import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { RecipeForm, type RecipeFormInitial } from "@/components/RecipeForm";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/recipes/$id/edit")({
  component: EditRecipe,
});

function EditRecipe() {
  const { id } = Route.useParams();
  const [initial, setInitial] = useState<RecipeFormInitial | null>(null);
  const [forbidden, setForbidden] = useState(false);

  useEffect(() => {
    (async () => {
      const { data: r } = await supabase.from("recipes").select("*").eq("id", id).maybeSingle();
      if (!r) {
        setForbidden(true);
        return;
      }
      const { data: { user } } = await supabase.auth.getUser();
      if (user?.id !== r.author_id) {
        setForbidden(true);
        return;
      }
      const [{ data: ings }, { data: stps }, { data: seas }] = await Promise.all([
        supabase.from("recipe_ingredients").select("*").eq("recipe_id", id).order("position"),
        supabase.from("recipe_steps").select("*").eq("recipe_id", id).order("position"),
        (supabase as any).from("recipe_seasonings").select("*").eq("recipe_id", id).order("position"),
      ]);
      setInitial({
        id: r.id,
        title: r.title,
        description: r.description ?? "",
        cover_image_url: r.cover_image_url,
        cook_time_minutes: r.cook_time_minutes,
        servings: r.servings,
        difficulty: r.difficulty,
        ingredients:
          ings && ings.length
            ? ings.map((i) => ({
                name: i.name,
                quantity: i.quantity ?? "",
                unit: i.unit ?? "",
              }))
            : [{ name: "", quantity: "", unit: "" }],
        seasonings:
          seas && seas.length
            ? (seas as any[]).map((s) => ({
                name: s.name,
                quantity: s.quantity ?? "",
                unit: s.unit ?? "",
              }))
            : [{ name: "", quantity: "", unit: "" }],
        steps:
          stps && stps.length
            ? stps.map((s: any) => ({ content: s.content, image_url: s.image_url ?? null }))
            : [{ content: "", image_url: null }],
      });
    })();
  }, [id]);

  if (forbidden) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-16 text-center">
        <p className="text-muted-foreground">You can't edit this recipe.</p>
        <Button asChild variant="link" className="mt-4">
          <Link to="/">Back home</Link>
        </Button>
      </div>
    );
  }

  if (!initial) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-16">
        <Loader2 className="mx-auto h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">Edit recipe</h1>
      <div className="mt-8">
        <RecipeForm initial={initial} />
      </div>
    </div>
  );
}
