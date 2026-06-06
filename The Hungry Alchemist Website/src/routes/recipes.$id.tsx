import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Clock, Users, ChefHat, Pencil, Trash2, ArrowLeft, Loader2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/recipes/$id")({
  component: RecipeDetail,
});

interface Recipe {
  id: string;
  title: string;
  description: string | null;
  cover_image_url: string | null;
  cook_time_minutes: number | null;
  servings: number | null;
  difficulty: string;
  created_at: string;
  author_id: string;
}

interface Item {
  id: string;
  name: string;
  quantity: string | null;
  unit: string | null;
  position: number;
}

interface Step {
  id: string;
  content: string;
  image_url: string | null;
  position: number;
}

function RecipeDetail() {
  const { id } = Route.useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [authorName, setAuthorName] = useState<string | null>(null);
  const [ingredients, setIngredients] = useState<Item[]>([]);
  const [seasonings, setSeasonings] = useState<Item[]>([]);
  const [steps, setSteps] = useState<Step[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const { data: r, error } = await supabase
        .from("recipes")
        .select("*")
        .eq("id", id)
        .maybeSingle();
      if (error || !r) {
        setLoading(false);
        return;
      }
      setRecipe(r as Recipe);
      const [{ data: prof }, { data: ings }, { data: stps }, { data: seas }] = await Promise.all([
        supabase.from("profiles").select("display_name").eq("id", r.author_id).maybeSingle(),
        supabase.from("recipe_ingredients").select("*").eq("recipe_id", id).order("position"),
        supabase.from("recipe_steps").select("*").eq("recipe_id", id).order("position"),
        (supabase as any).from("recipe_seasonings").select("*").eq("recipe_id", id).order("position"),
      ]);
      setAuthorName(prof?.display_name ?? null);
      setIngredients((ings as Item[]) ?? []);
      setSeasonings((seas as Item[]) ?? []);
      setSteps((stps as unknown as Step[]) ?? []);
      setLoading(false);
    })();
  }, [id]);

  const handleDelete = async () => {
    if (!confirm("Delete this recipe? This cannot be undone.")) return;
    setDeleting(true);
    const { error } = await supabase.from("recipes").delete().eq("id", id);
    setDeleting(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Recipe deleted");
    navigate({ to: "/" });
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-16">
        <Loader2 className="mx-auto h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!recipe) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-16 text-center">
        <p className="text-muted-foreground">Recipe not found.</p>
        <Button asChild variant="link" className="mt-4">
          <Link to="/">Back to recipes</Link>
        </Button>
      </div>
    );
  }

  const isOwner = user?.id === recipe.author_id;
  const date = new Date(recipe.created_at).toLocaleDateString(undefined, {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const renderList = (items: Item[]) => (
    <ul className="mt-4 divide-y divide-border rounded-xl border border-border bg-card">
      {items.map((ing) => (
        <li key={ing.id} className="flex items-baseline gap-3 px-5 py-3 text-sm">
          <span className="min-w-[5rem] font-medium text-foreground">
            {[ing.quantity, ing.unit].filter(Boolean).join(" ")}
          </span>
          <span className="text-foreground">{ing.name}</span>
        </li>
      ))}
    </ul>
  );

  return (
    <article className="mx-auto max-w-3xl px-6 py-12">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> All recipes
      </Link>

      <header className="mt-6">
        <h1 className="text-balance text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
          {recipe.title}
        </h1>
        {recipe.description && (
          <p className="mt-4 text-pretty text-lg leading-relaxed text-muted-foreground">
            {recipe.description}
          </p>
        )}
        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
          <span>By {authorName ?? "Anonymous"}</span>
          <span>·</span>
          <span>{date}</span>
        </div>
      </header>

      {recipe.cover_image_url && (
        <img
          src={recipe.cover_image_url}
          alt={recipe.title}
          className="mt-8 aspect-[16/9] w-full rounded-2xl object-cover"
        />
      )}

      <div className="mt-8 flex flex-wrap items-center gap-6 rounded-xl border border-border bg-card px-6 py-4 text-sm">
        {recipe.cook_time_minutes != null && (
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span className="font-medium">{recipe.cook_time_minutes} min</span>
          </div>
        )}
        {recipe.servings != null && (
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-muted-foreground" />
            <span className="font-medium">{recipe.servings} servings</span>
          </div>
        )}
        <div className="flex items-center gap-2">
          <ChefHat className="h-4 w-4 text-muted-foreground" />
          <span className="font-medium capitalize">{recipe.difficulty}</span>
        </div>
      </div>

      {isOwner && (
        <div className="mt-6 flex gap-2">
          <Button asChild variant="outline" size="sm">
            <Link to="/recipes/$id/edit" params={{ id: recipe.id }}>
              <Pencil className="mr-1.5 h-4 w-4" /> Edit
            </Link>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleDelete}
            disabled={deleting}
            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
          >
            <Trash2 className="mr-1.5 h-4 w-4" /> Delete
          </Button>
        </div>
      )}

      {ingredients.length > 0 && (
        <section className="mt-12">
          <h2 className="text-xl font-semibold tracking-tight">Ingredients</h2>
          {renderList(ingredients)}
        </section>
      )}

      {seasonings.length > 0 && (
        <section className="mt-12">
          <h2 className="text-xl font-semibold tracking-tight">Seasonings</h2>
          {renderList(seasonings)}
        </section>
      )}

      {steps.length > 0 && (
        <section className="mt-12">
          <h2 className="text-xl font-semibold tracking-tight">Instructions</h2>
          <ol className="mt-4 space-y-6">
            {steps.map((s, i) => (
              <li key={s.id} className="flex gap-4">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                  {i + 1}
                </div>
                <div className="flex-1 space-y-3 pt-0.5">
                  <p className="text-pretty leading-relaxed text-foreground">{s.content}</p>
                  {s.image_url && (
                    <img
                      src={s.image_url}
                      alt={`Step ${i + 1}`}
                      className="aspect-video w-full max-w-lg rounded-lg object-cover"
                    />
                  )}
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}
    </article>
  );
}
