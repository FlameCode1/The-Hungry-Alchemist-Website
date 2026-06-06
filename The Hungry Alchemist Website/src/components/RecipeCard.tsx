import { Link } from "@tanstack/react-router";
import { Clock, Users } from "lucide-react";

export interface RecipeCardData {
  id: string;
  title: string;
  description: string | null;
  cover_image_url: string | null;
  cook_time_minutes: number | null;
  servings: number | null;
  created_at: string;
  author_name: string | null;
}

export function RecipeCard({ recipe }: { recipe: RecipeCardData }) {
  const date = new Date(recipe.created_at).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <Link
      to="/recipes/$id"
      params={{ id: recipe.id }}
      className="group flex flex-col overflow-hidden rounded-xl border border-border/70 bg-card transition-all hover:border-border hover:shadow-[0_8px_30px_-12px_rgba(0,0,0,0.08)]"
    >
      <div className="aspect-[4/3] overflow-hidden bg-muted">
        {recipe.cover_image_url ? (
          <img
            src={recipe.cover_image_url}
            alt={recipe.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-muted-foreground">
            <span className="text-sm">No image</span>
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div>
          <h3 className="line-clamp-1 text-base font-semibold tracking-tight text-foreground">
            {recipe.title}
          </h3>
          {recipe.description && (
            <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
              {recipe.description}
            </p>
          )}
        </div>
        <div className="mt-auto flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-3">
            {recipe.cook_time_minutes != null && (
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {recipe.cook_time_minutes}m
              </span>
            )}
            {recipe.servings != null && (
              <span className="inline-flex items-center gap-1">
                <Users className="h-3 w-3" />
                {recipe.servings}
              </span>
            )}
          </div>
          <span className="truncate">
            {recipe.author_name ?? "Anonymous"} · {date}
          </span>
        </div>
      </div>
    </Link>
  );
}
