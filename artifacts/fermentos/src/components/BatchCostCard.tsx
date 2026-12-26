import { useMemo } from "react";
import { Link } from "wouter";
import { DollarSign } from "lucide-react";
import {
  useGetRecipe,
  useGetUnitSystem,
  useListInventory,
  getGetRecipeQueryKey,
  getGetUnitSystemQueryKey,
  type RecipeIngredient,
  type RecipeVariant,
} from "@workspace/api-client-react";
import { costPerServing, formatMoney, priceIngredients, problemText } from "@/lib/batchCost";
import { scaleFactor, scaleIngredients } from "@/lib/recipeScale";
import { ingredientsForVariant, resolveSessionVariant } from "@/lib/recipeVariants";

const UNPRICED_SHOWN = 4;

function calculatorHref(recipeId: number, variant: RecipeVariant | null, gallons?: number): string {
  const params = new URLSearchParams({ recipe: String(recipeId) });
  if (variant) params.set("variant", variant);
  if (gallons) params.set("gallons", String(gallons));
  return `/calculators?${params}`;
}

/**
 * What a batch's ingredients cost at today's prices, from the Ingredients
 * page. `ingredients` are already the right version and size. `message`
 * replaces the figures, for when there is nothing sensible to price.
 */
export function BatchCostCard({ ingredients, batchSizeGallons, href, message }: {
  ingredients: readonly Pick<RecipeIngredient, "id" | "name" | "type" | "amount" | "unit">[];
  batchSizeGallons: number;
  href: string;
  message?: string;
}) {
  const { data: unitData } = useGetUnitSystem({ query: { queryKey: getGetUnitSystemQueryKey() } });
  const { data: inventory = [] } = useListInventory({});
  const metric = unitData?.system === "metric";

  const cost = useMemo(
    () => priceIngredients(
      ingredients.map((i) => ({ key: String(i.id), name: i.name, type: i.type, amount: i.amount, unit: i.unit })),
      inventory,
    ),
    [ingredients, inventory],
  );
  const serving = costPerServing(cost.total, batchSizeGallons);
  const unpricedLines = cost.lines.filter((l) => l.cost == null);
  const nothingPriced = cost.lines.length > 0 && unpricedLines.length === cost.lines.length;

  return (
    <div className="bg-card border border-card-border rounded-lg">
      <div className="px-4 py-3 border-b border-card-border flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-foreground flex items-center gap-1.5">
          <DollarSign className="w-4 h-4 text-muted-foreground" />Cost
        </h2>
        <Link href={href} className="text-xs text-muted-foreground underline">Open in calculator</Link>
      </div>
      <div className="p-4 space-y-2">
        {message ? (
          <p className="text-sm text-muted-foreground">{message}</p>
        ) : cost.lines.length === 0 ? (
          <p className="text-sm text-muted-foreground">No ingredients to price.</p>
        ) : nothingPriced ? (
          <p className="text-sm text-muted-foreground">
            None of these ingredients has a price yet. Add prices on the{" "}
            <Link href="/ingredients" className="underline">Ingredients</Link> page to see what a batch costs.
          </p>
        ) : (
          <>
            <div className="flex items-baseline justify-between gap-3 flex-wrap">
              <p className="text-sm text-muted-foreground">
                {cost.unpriced > 0 ? "At least" : "Ingredients"}{" "}
                <span className="text-xl font-bold text-foreground">{formatMoney(cost.total)}</span>
              </p>
              {serving && (
                <p className="text-sm text-muted-foreground">
                  {metric
                    ? <>{formatMoney(serving.perLitre)} per litre</>
                    : <>{formatMoney(serving.perPint)} per pint</>}
                </p>
              )}
            </div>
            <p className="text-xs text-muted-foreground">At today's prices from your Ingredients page.</p>
          </>
        )}
        {!message && unpricedLines.length > 0 && !nothingPriced && (
          <div className="text-xs space-y-0.5 pt-1">
            <p className="text-amber-700 dark:text-amber-400">
              {unpricedLines.length} {unpricedLines.length === 1 ? "item isn't" : "items aren't"} priced:
            </p>
            <ul className="text-muted-foreground space-y-0.5">
              {unpricedLines.slice(0, UNPRICED_SHOWN).map((l) => (
                <li key={l.key}>
                  <Link href="/ingredients" className="underline">{l.name}</Link>: {problemText(l)}
                </li>
              ))}
              {unpricedLines.length > UNPRICED_SHOWN && <li>…and {unpricedLines.length - UNPRICED_SHOWN} more</li>}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

/** A recipe's cost for the version being looked at; "All" has no single cost. */
export function RecipeCostCard({ recipeId, ingredients, batchSizeGallons, multiVariant, variant }: {
  recipeId: number;
  ingredients: readonly RecipeIngredient[];
  batchSizeGallons: number;
  multiVariant: boolean;
  variant: RecipeVariant | null;
}) {
  const shown = useMemo(() => ingredientsForVariant(ingredients, variant), [ingredients, variant]);
  return (
    <BatchCostCard
      ingredients={shown}
      batchSizeGallons={batchSizeGallons}
      href={calculatorHref(recipeId, variant)}
      message={multiVariant && variant == null ? "Pick a version above to see what it costs." : undefined}
    />
  );
}

/**
 * A batch's cost: its recipe's ingredients for the version it's brewing,
 * scaled to its size, the same way brew day lists them. Follows the live
 * recipe, like the rest of a running batch.
 */
export function BrewCostCard({ recipeId, recipeVariant, batchSizeGallons }: {
  recipeId: number;
  recipeVariant: RecipeVariant | null | undefined;
  batchSizeGallons: number;
}) {
  const { data: recipe } = useGetRecipe(recipeId, { query: { queryKey: getGetRecipeQueryKey(recipeId) } });
  const variant = resolveSessionVariant(recipe?.variants, recipeVariant);
  const ingredients = useMemo(
    () => scaleIngredients(
      ingredientsForVariant(recipe?.ingredients ?? [], variant),
      scaleFactor(recipe?.batchSizeGallons, batchSizeGallons),
    ),
    [recipe?.ingredients, recipe?.batchSizeGallons, variant, batchSizeGallons],
  );
  if (!recipe) return null;
  return <BatchCostCard ingredients={ingredients} batchSizeGallons={batchSizeGallons} href={calculatorHref(recipeId, variant, batchSizeGallons)} />;
}
