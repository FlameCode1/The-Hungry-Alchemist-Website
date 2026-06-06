import { useState, type FormEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { Plus, Trash2, Loader2, ImagePlus, X } from "lucide-react";

export interface RecipeFormInitial {
  id?: string;
  title: string;
  description: string;
  cover_image_url: string | null;
  cook_time_minutes: number | null;
  servings: number | null;
  difficulty: "easy" | "medium" | "hard";
  ingredients: { name: string; quantity: string; unit: string }[];
  seasonings: { name: string; quantity: string; unit: string }[];
  steps: { content: string; image_url: string | null }[];
}

const empty: RecipeFormInitial = {
  title: "",
  description: "",
  cover_image_url: null,
  cook_time_minutes: 30,
  servings: 4,
  difficulty: "easy",
  ingredients: [{ name: "", quantity: "", unit: "" }],
  seasonings: [{ name: "", quantity: "", unit: "" }],
  steps: [{ content: "", image_url: null }],
};

export function RecipeForm({ initial = empty }: { initial?: RecipeFormInitial }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState<RecipeFormInitial>(initial);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [stepUploading, setStepUploading] = useState<number | null>(null);

  const update = <K extends keyof RecipeFormInitial>(k: K, v: RecipeFormInitial[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const uploadImage = async (file: File): Promise<string> => {
    if (!user) throw new Error("Not signed in");
    const ext = file.name.split(".").pop();
    const path = `${user.id}/${crypto.randomUUID()}.${ext}`;
    const { error: upErr } = await supabase.storage
      .from("recipe-covers")
      .upload(path, file, { upsert: false });
    if (upErr) throw upErr;
    return supabase.storage.from("recipe-covers").getPublicUrl(path).data.publicUrl;
  };

  const handleCoverUpload = async (file: File) => {
    setUploading(true);
    try {
      const url = await uploadImage(file);
      update("cover_image_url", url);
      toast.success("Image uploaded");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleStepImageUpload = async (i: number, file: File) => {
    setStepUploading(i);
    try {
      const url = await uploadImage(file);
      const next = [...form.steps];
      next[i] = { ...next[i], image_url: url };
      update("steps", next);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setStepUploading(null);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!form.title.trim()) {
      toast.error("Title is required");
      return;
    }
    setSaving(true);
    try {
      let recipeId = form.id;
      const payload = {
        title: form.title.trim(),
        description: form.description.trim() || null,
        cover_image_url: form.cover_image_url,
        cook_time_minutes: form.cook_time_minutes,
        servings: form.servings,
        difficulty: form.difficulty,
        author_id: user.id,
      };

      if (recipeId) {
        const { error } = await supabase.from("recipes").update(payload).eq("id", recipeId);
        if (error) throw error;
        await supabase.from("recipe_ingredients").delete().eq("recipe_id", recipeId);
        await supabase.from("recipe_steps").delete().eq("recipe_id", recipeId);
        await (supabase as any).from("recipe_seasonings").delete().eq("recipe_id", recipeId);
      } else {
        const { data, error } = await supabase
          .from("recipes")
          .insert(payload)
          .select("id")
          .single();
        if (error) throw error;
        recipeId = data.id;
      }

      const ingredients = form.ingredients
        .map((ing, i) => ({ ...ing, position: i, recipe_id: recipeId! }))
        .filter((ing) => ing.name.trim());
      const seasonings = form.seasonings
        .map((s, i) => ({ ...s, position: i, recipe_id: recipeId! }))
        .filter((s) => s.name.trim());
      const steps = form.steps
        .map((s, i) => ({
          content: s.content.trim(),
          image_url: s.image_url,
          position: i,
          recipe_id: recipeId!,
        }))
        .filter((s) => s.content);

      if (ingredients.length) {
        const { error } = await supabase.from("recipe_ingredients").insert(ingredients);
        if (error) throw error;
      }
      if (seasonings.length) {
        const { error } = await (supabase as any).from("recipe_seasonings").insert(seasonings);
        if (error) throw error;
      }
      if (steps.length) {
        const { error } = await supabase.from("recipe_steps").insert(steps);
        if (error) throw error;
      }

      toast.success(form.id ? "Recipe updated" : "Recipe published");
      navigate({ to: "/recipes/$id", params: { id: recipeId! } });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const renderItemList = (
    field: "ingredients" | "seasonings",
    placeholder: string,
  ) => (
    <div className="space-y-2">
      {form[field].map((ing, i) => (
        <div key={i} className="flex gap-2">
          <Input
            placeholder="Qty"
            value={ing.quantity}
            className="w-20"
            onChange={(e) => {
              const next = [...form[field]];
              next[i] = { ...ing, quantity: e.target.value };
              update(field, next);
            }}
          />
          <Input
            placeholder="Unit"
            value={ing.unit}
            className="w-24"
            onChange={(e) => {
              const next = [...form[field]];
              next[i] = { ...ing, unit: e.target.value };
              update(field, next);
            }}
          />
          <Input
            placeholder={placeholder}
            value={ing.name}
            className="flex-1"
            onChange={(e) => {
              const next = [...form[field]];
              next[i] = { ...ing, name: e.target.value };
              update(field, next);
            }}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => update(field, form[field].filter((_, idx) => idx !== i))}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ))}
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          value={form.title}
          onChange={(e) => update("title", e.target.value)}
          placeholder="Roast chicken with herbs"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="desc">Description</Label>
        <Textarea
          id="desc"
          value={form.description}
          onChange={(e) => update("description", e.target.value)}
          placeholder="A short summary of the dish..."
          rows={3}
        />
      </div>

      <div className="space-y-2">
        <Label>Cover image</Label>
        {form.cover_image_url && (
          <img
            src={form.cover_image_url}
            alt=""
            className="aspect-[4/3] w-full max-w-md rounded-lg object-cover"
          />
        )}
        <Input
          type="file"
          accept="image/*"
          disabled={uploading}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleCoverUpload(f);
          }}
        />
        {uploading && <p className="text-xs text-muted-foreground">Uploading…</p>}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="cook">Cook time (min)</Label>
          <Input
            id="cook"
            type="number"
            min={0}
            value={form.cook_time_minutes ?? ""}
            onChange={(e) =>
              update("cook_time_minutes", e.target.value ? Number(e.target.value) : null)
            }
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="serv">Servings</Label>
          <Input
            id="serv"
            type="number"
            min={1}
            value={form.servings ?? ""}
            onChange={(e) =>
              update("servings", e.target.value ? Number(e.target.value) : null)
            }
          />
        </div>
        <div className="space-y-2">
          <Label>Difficulty</Label>
          <Select
            value={form.difficulty}
            onValueChange={(v) => update("difficulty", v as RecipeFormInitial["difficulty"])}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="easy">Easy</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="hard">Hard</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-3">
        <Label>Ingredients</Label>
        {renderItemList("ingredients", "Ingredient")}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() =>
            update("ingredients", [...form.ingredients, { name: "", quantity: "", unit: "" }])
          }
        >
          <Plus className="mr-1 h-4 w-4" /> Add ingredient
        </Button>
      </div>

      <div className="space-y-3">
        <Label>Seasonings</Label>
        {renderItemList("seasonings", "Seasoning (e.g. salt, paprika)")}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() =>
            update("seasonings", [...form.seasonings, { name: "", quantity: "", unit: "" }])
          }
        >
          <Plus className="mr-1 h-4 w-4" /> Add seasoning
        </Button>
      </div>

      <div className="space-y-3">
        <Label>Steps</Label>
        <div className="space-y-4">
          {form.steps.map((s, i) => (
            <div key={i} className="rounded-lg border border-border bg-card p-3">
              <div className="flex gap-2">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-muted text-sm font-medium text-muted-foreground">
                  {i + 1}
                </div>
                <Textarea
                  value={s.content}
                  onChange={(e) => {
                    const next = [...form.steps];
                    next[i] = { ...s, content: e.target.value };
                    update("steps", next);
                  }}
                  placeholder="Describe this step..."
                  rows={2}
                  className="flex-1"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => update("steps", form.steps.filter((_, idx) => idx !== i))}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              <div className="mt-3 pl-12">
                {s.image_url ? (
                  <div className="relative inline-block">
                    <img
                      src={s.image_url}
                      alt=""
                      className="aspect-video w-full max-w-xs rounded-md object-cover"
                    />
                    <Button
                      type="button"
                      variant="secondary"
                      size="icon"
                      className="absolute right-1 top-1 h-7 w-7"
                      onClick={() => {
                        const next = [...form.steps];
                        next[i] = { ...s, image_url: null };
                        update("steps", next);
                      }}
                    >
                      <X className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ) : (
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-muted-foreground hover:text-foreground">
                    {stepUploading === i ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <ImagePlus className="h-4 w-4" />
                    )}
                    <span>{stepUploading === i ? "Uploading…" : "Add image for this step"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      disabled={stepUploading !== null}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleStepImageUpload(i, f);
                      }}
                    />
                  </label>
                )}
              </div>
            </div>
          ))}
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => update("steps", [...form.steps, { content: "", image_url: null }])}
        >
          <Plus className="mr-1 h-4 w-4" /> Add step
        </Button>
      </div>

      <div className="flex gap-3">
        <Button type="submit" disabled={saving || uploading || stepUploading !== null}>
          {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {form.id ? "Save changes" : "Publish recipe"}
        </Button>
        <Button type="button" variant="outline" onClick={() => navigate({ to: "/" })}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
