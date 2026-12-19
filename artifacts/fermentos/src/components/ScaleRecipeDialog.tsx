import { useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";
import { Loader2, Scaling } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useForkRecipe,
  getListRecipesQueryKey,
  getGetRecipeQueryKey,
  getListFlowsQueryKey,
  type EquipmentProfile,
  type RecipeIngredient,
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { getErrorMessage } from "@/lib/utils";
import { scaleFactor, scaleIngredients } from "@/lib/recipeScale";
import { brewhouseVolumes, galIn } from "@/lib/brewhouseVolumes";
import { LITRES_PER_GALLON } from "@/lib/waterChemistry";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  recipe: { id: number; name: string; batchSizeGallons: number; ingredients?: RecipeIngredient[]; steps?: unknown[] };
  profile: EquipmentProfile | null;
  volumeUnit: "gal" | "L";
}

const fmt = (n: number) => String(Math.round(n * 100) / 100);

/**
 * Scale a recipe to a new batch size, as a new copy. The server does the
 * scaling (POST /recipes/:id/fork with batchSizeGallons); the preview here uses
 * the same rules from lib/recipeScale.ts.
 */
export function ScaleRecipeDialog({ open, onOpenChange, recipe, profile, volumeUnit }: Props) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [sizeInput, setSizeInput] = useState("");
  const [name, setName] = useState("");
  const [nameEdited, setNameEdited] = useState(false);

  useEffect(() => {
    if (open) {
      setSizeInput("");
      setName("");
      setNameEdited(false);
    }
  }, [open]);

  const size = Number(sizeInput);
  const targetGallons = size > 0 ? (volumeUnit === "L" ? size / LITRES_PER_GALLON : size) : null;
  const factor = scaleFactor(recipe.batchSizeGallons, targetGallons);
  const ready = targetGallons != null && factor !== 1;
  const defaultName = targetGallons != null ? `${recipe.name} (${fmt(size)} ${volumeUnit})` : "";
  const shownName = nameEdited ? name : defaultName;

  const ingredients = recipe.ingredients ?? [];
  const scaled = useMemo(() => scaleIngredients(ingredients, factor), [ingredients, factor]);
  const volumes = profile && targetGallons != null ? brewhouseVolumes(targetGallons, profile) : null;

  const fork = useForkRecipe({
    mutation: {
      onSuccess: (copy) => {
        qc.invalidateQueries({ queryKey: getListRecipesQueryKey() });
        qc.invalidateQueries({ queryKey: getGetRecipeQueryKey(recipe.id) });
        qc.invalidateQueries({ queryKey: getListFlowsQueryKey() });
        onOpenChange(false);
        navigate(`/recipes/${copy.id}`);
        toast({ title: `Scaled ${recipe.name} to ${fmt(size)} ${volumeUnit}` });
      },
      onError: (err: unknown) => {
        toast({ title: "Failed to scale recipe", description: getErrorMessage(err), variant: "destructive" });
      },
    },
  });

  const submit = () => {
    if (!ready || targetGallons == null) return;
    fork.mutate({ id: recipe.id, data: { name: shownName.trim() || undefined, batchSizeGallons: targetGallons } });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Scale this recipe</DialogTitle>
          <DialogDescription>
            Makes a copy at a new batch size with every ingredient and water salt scaled to match. This recipe and its
            brews stay as they are.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">
              Batch size ({volumeUnit}) — now {galIn(recipe.batchSizeGallons, volumeUnit)}
            </label>
            <Input
              type="number"
              inputMode="decimal"
              min={0}
              step="0.1"
              value={sizeInput}
              onChange={(e) => setSizeInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") submit(); }}
              autoFocus
            />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Name</label>
            <Input
              value={shownName}
              onChange={(e) => { setName(e.target.value); setNameEdited(true); }}
              placeholder={recipe.name}
            />
          </div>
        </div>

        {ready && (
          <div className="space-y-3">
            <p className="text-xs text-muted-foreground">
              × {factor.toFixed(2)}. OG, IBU and colour stay the same. Packs, tabs and other whole items round up.
            </p>
            {ingredients.length > 0 && (
              <ul className="text-sm divide-y divide-border border border-border rounded-md">
                {ingredients.map((ing, i) => (
                  <li key={ing.id} className="flex items-center justify-between gap-3 px-3 py-1.5">
                    <span className="truncate text-foreground">{ing.name}</span>
                    <span className="shrink-0 tabular-nums text-muted-foreground">
                      {ing.amount} → <span className="font-medium text-foreground">{scaled[i]!.amount}</span> {ing.unit}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            {volumes && profile && (
              <p className="text-xs text-muted-foreground">
                With {profile.name}: pre-boil {galIn(volumes.preBoilGallons, volumeUnit)} {volumeUnit}.
                {Math.abs(profile.batchSizeGallons - targetGallons!) > 0.01 &&
                  ` That brewhouse is set up for ${galIn(profile.batchSizeGallons, volumeUnit)} ${volumeUnit} batches, so check it fits.`}
              </p>
            )}
            {(recipe.steps?.length ?? 0) > 0 && (
              <p className="text-xs text-muted-foreground">Step text is copied as written, so any amounts in it aren't changed.</p>
            )}
          </div>
        )}

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={submit} disabled={!ready || fork.isPending}>
            {fork.isPending ? <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> : <Scaling className="w-3.5 h-3.5 mr-1.5" />}
            Create scaled copy
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
