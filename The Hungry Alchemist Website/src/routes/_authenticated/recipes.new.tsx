import { createFileRoute } from "@tanstack/react-router";
import { RecipeForm } from "@/components/RecipeForm";

export const Route = createFileRoute("/_authenticated/recipes/new")({
  component: NewRecipe,
});

function NewRecipe() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">New recipe</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Share something delicious.
      </p>
      <div className="mt-8">
        <RecipeForm />
      </div>
    </div>
  );
}
