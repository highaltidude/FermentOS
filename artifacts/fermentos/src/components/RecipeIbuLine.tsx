import { Link } from "wouter";
import { useListInventory, type RecipeVariant } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { cToF } from "@/lib/carbonation";
import { DEFAULT_GRAVITY, DEFAULT_WHIRLPOOL_C, recipeIbu, type IbuIngredient } from "@/lib/ibu";

/** The Hop Bitterness calculator, loaded with this recipe's version. */
export function hopCalculatorHref(recipeId: number, variant: RecipeVariant | null): string {
  const params = new URLSearchParams({ calc: "hops", recipe: String(recipeId) });
  if (variant) params.set("variant", variant);
  return `/calculators?${params.toString()}`;
}

const list = (names: string[]) => [...new Set(names)].join(", ");

/**
 * The IBU the recipe's hops work out to, under its stats, beside the IBU it
 * was saved with. Nothing is saved until "Use" is pressed, so a kit's printed
 * IBU isn't lost. Shows nothing for a recipe with no boil or whirlpool hops,
 * or while every version is shown at once.
 */
export function RecipeIbuLine({ recipeId, ingredients, batchSizeGallons, originalGravity, storedIbu, variant, showingAll, onUse, saving }: {
  recipeId: number;
  /** Already narrowed to the version on show. */
  ingredients: readonly IbuIngredient[];
  batchSizeGallons: number;
  originalGravity: number | null | undefined;
  storedIbu: number | null | undefined;
  variant: RecipeVariant | null;
  showingAll: boolean;
  onUse: (ibu: number) => void;
  saving: boolean;
}) {
  const { data: inventory = [] } = useListInventory({});
  if (showingAll) return null;
  const result = recipeIbu(ingredients, inventory, { batchSizeGallons, originalGravity });
  if (result.lines.length === 0) return null;

  const calculated = Math.round(result.total);
  const matches = storedIbu != null && Math.round(storedIbu) === calculated;
  const notes: string[] = [];
  if (result.hasWhirlpool) notes.push(`whirlpool hops at ${DEFAULT_WHIRLPOOL_C} °C (${Math.round(cToF(DEFAULT_WHIRLPOOL_C))} °F)`);
  if (result.assumedGravity) notes.push(`no OG set, so ${DEFAULT_GRAVITY.toFixed(3)} assumed`);

  return (
    <div className="border-t border-border pt-3 mb-3 flex items-center gap-x-3 gap-y-1 flex-wrap text-xs text-muted-foreground">
      {result.complete ? (
        <>
          <span>
            IBU from the hops: <span className="text-foreground font-medium">{calculated}</span> (Tinseth
            {notes.length > 0 ? `; ${notes.join("; ")}` : ""})
          </span>
          {matches ? (
            <span>matches the saved IBU</span>
          ) : (
            <Button type="button" size="sm" variant="outline" className="h-6 px-2 text-xs" disabled={saving} onClick={() => onUse(calculated)}>
              Use {calculated}
            </Button>
          )}
        </>
      ) : (
        <span>
          IBU can&apos;t be worked out from the hops yet:
          {result.missingAlpha.length > 0 && ` no alpha acid for ${list(result.missingAlpha)}`}
          {result.missingAlpha.length > 0 && result.notAWeight.length > 0 && ";"}
          {result.notAWeight.length > 0 && ` ${list(result.notAWeight)} not measured by weight`}
          .
        </span>
      )}
      <Link href={hopCalculatorHref(recipeId, variant)} className="text-primary hover:underline">Open in calculator</Link>
    </div>
  );
}
