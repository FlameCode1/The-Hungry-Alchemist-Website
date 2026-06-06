import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { RecipeCard, type RecipeCardData } from "@/components/RecipeCard";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { SaltPepperIcon } from "@/components/SaltPepperIcon";

export const Route = createFileRoute("/")({
  component: Index,
});

type RecipeRow = RecipeCardData & { author_id: string };

function Index() {
  const [recipes, setRecipes] = useState<RecipeRow[] | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    (async () => {
      const { data: rows, error } = await supabase
        .from("recipes")
        .select(
          "id, title, description, cover_image_url, cook_time_minutes, servings, created_at, author_id",
        )
        .order("created_at", { ascending: false })
        .limit(60);
      if (error) {
        console.error(error);
        setRecipes([]);
        return;
      }
      const ids = Array.from(new Set(rows.map((r) => r.author_id)));
      const { data: profs } = await supabase
        .from("profiles")
        .select("id, display_name")
        .in("id", ids);
      const map = new Map(profs?.map((p) => [p.id, p.display_name]) ?? []);
      setRecipes(
        rows.map((r) => ({
          ...r,
          author_name: map.get(r.author_id) ?? "Anonymous",
        })),
      );
    })();
  }, []);

  const filtered = useMemo(() => {
    if (!recipes) return null;
    const q = query.trim().toLowerCase();
    if (!q) return recipes;
    return recipes.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        (r.description ?? "").toLowerCase().includes(q),
    );
  }, [recipes, query]);

  return (
    <div className="mx-auto max-w-6xl px-6 py-16 sm:py-24">
      <section className="mx-auto max-w-2xl text-center">
        <h1 className="flex flex-wrap items-center justify-center gap-4 text-balance text-4xl font-semibold tracking-tight text-foreground sm:gap-5 sm:text-5xl">
          <span>The Hungry Alchemist</span>
          <SaltPepperIcon
            className="h-16 w-auto text-foreground sm:h-[5.5rem]"
            aria-hidden
          />
        </h1>
        <p className="mt-4 text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
          A place for you to upload, or check other people recipes. for free.
        </p>
        <div className="relative mx-auto mt-10 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search recipes..."
            className="h-11 pl-10"
          />
        </div>
      </section>

      <section className="mt-16">
        {filtered === null ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="aspect-[4/3] animate-pulse rounded-xl bg-muted"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border py-20 text-center">
            <p className="text-sm text-muted-foreground">
              {query ? "No recipes match your search." : "No recipes yet. Be the first to share one."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((r) => (
              <RecipeCard key={r.id} recipe={r} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
