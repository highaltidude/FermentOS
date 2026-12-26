import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link } from "wouter";
import { DollarSign, Plus, X } from "lucide-react";
import {
  useGetRecipe,
  useGetUnitSystem,
  useListInventory,
  useListRecipes,
  getGetRecipeQueryKey,
  getGetUnitSystemQueryKey,
  type RecipeVariant,
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { VariantSwitcher } from "@/components/VariantChips";
import {
  costPerServing,
  formatMoney,
  priceIngredients,
  problemText,
  servingRows,
  type CostIngredient,
  type ManualPrice,
} from "@/lib/batchCost";
import { scaleFactor, scaleIngredients } from "@/lib/recipeScale";
import { ingredientsForVariant, isMultiVariant } from "@/lib/recipeVariants";
import { LITRES_PER_GALLON } from "@/lib/waterChemistry";

const NONE = "none";

type CustomLine = { key: string; name: string; amount: string; unit: string; price: string };
type Extra = { key: string; label: string; amount: string };

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-1">
      <label className="text-xs text-muted-foreground">{label}</label>
      {children}
    </div>
  );
}

const num = (s: string) => {
  const n = parseFloat(s);
  return Number.isFinite(n) ? n : NaN;
};

/** "1.5" not "1.50" for amounts; scaled amounts are already rounded. */
const amountText = (n: number) => String(Math.round(n * 100) / 100);

export function BatchCostCalculator({ initialRecipeId, initialVariant, initialGallons }: {
  initialRecipeId?: number | null;
  initialVariant?: RecipeVariant | null;
  /** A batch's own size, when it differs from its recipe's. */
  initialGallons?: number | null;
}) {
  const { data: unitData } = useGetUnitSystem({ query: { queryKey: getGetUnitSystemQueryKey() } });
  const system = unitData?.system;
  const metric = system === "metric";
  const volumeUnit = metric ? "L" : "gal";

  const { data: recipes = [] } = useListRecipes();
  const { data: inventory = [] } = useListInventory({});

  const [recipeId, setRecipeId] = useState<number | null>(initialRecipeId ?? null);
  const [variant, setVariant] = useState<RecipeVariant | null>(initialVariant ?? null);
  const [batchSize, setBatchSize] = useState("");
  const [manual, setManual] = useState<Record<string, string>>({});
  const [custom, setCustom] = useState<CustomLine[]>([]);
  const [extras, setExtras] = useState<Extra[]>([]);
  const [nextKey, setNextKey] = useState(1);

  // Opened from a recipe page: it sits below the other calculators, so bring it into view.
  const cardRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (initialRecipeId != null) cardRef.current?.scrollIntoView({ block: "start" });
  }, [initialRecipeId]);

  const { data: recipe } = useGetRecipe(recipeId ?? 0, {
    query: { enabled: recipeId != null, queryKey: getGetRecipeQueryKey(recipeId ?? 0) },
  });
  const activeRecipe = recipeId != null && recipe?.id === recipeId ? recipe : undefined;

  // A newly picked recipe brings its batch size and, for a recipe with
  // versions, its first version (or the one the link asked for).
  useEffect(() => {
    if (!activeRecipe) return;
    // The linked batch's size the first time, the recipe's after that.
    const gallons = activeRecipe.id === initialRecipeId && initialGallons ? initialGallons : activeRecipe.batchSizeGallons;
    setBatchSize(amountText(metric ? gallons * LITRES_PER_GALLON : gallons));
    setVariant((v) => (isMultiVariant(activeRecipe.variants)
      ? (v && activeRecipe.variants.includes(v) ? v : activeRecipe.variants[0]!)
      : null));
    setManual({});
  }, [activeRecipe?.id]);

  const sizeVal = num(batchSize);
  const batchGallons = Number.isFinite(sizeVal) && sizeVal > 0
    ? (metric ? sizeVal / LITRES_PER_GALLON : sizeVal)
    : null;

  const recipeLines: CostIngredient[] = useMemo(() => {
    if (!activeRecipe) return [];
    const factor = scaleFactor(activeRecipe.batchSizeGallons, batchGallons);
    const ings = scaleIngredients(ingredientsForVariant(activeRecipe.ingredients ?? [], variant), factor);
    return ings.map((i) => ({ key: `r${i.id}`, name: i.name, type: i.type, amount: i.amount, unit: i.unit }));
  }, [activeRecipe, variant, batchGallons]);

  const customLines: CostIngredient[] = custom
    .filter((c) => c.name.trim() !== "" && num(c.amount) > 0)
    // Its own type, so a hand-entered line is only ever priced by hand.
    .map((c) => ({ key: c.key, name: c.name.trim(), type: "custom", amount: num(c.amount), unit: c.unit.trim() || "each" }));

  const manualPrices: Record<string, ManualPrice> = {};
  for (const line of recipeLines) {
    const p = num(manual[line.key] ?? "");
    if (p >= 0) manualPrices[line.key] = { price: p, unit: line.unit };
  }
  for (const c of custom) {
    const p = num(c.price);
    if (p >= 0) manualPrices[c.key] = { price: p, unit: c.unit.trim() || "each" };
  }

  const priced = priceIngredients([...recipeLines, ...customLines], inventory, manualPrices);
  const extrasTotal = extras.reduce((sum, e) => sum + (num(e.amount) > 0 ? num(e.amount) : 0), 0);
  const total = Math.round((priced.total + extrasTotal) * 100) / 100;
  const serving = costPerServing(total, batchGallons);
  const recipeCost = priced.lines.filter((l) => l.key.startsWith("r"));
  const anyLines = recipeLines.length > 0 || customLines.length > 0 || extrasTotal > 0;

  const takeKey = (prefix: string) => {
    setNextKey((k) => k + 1);
    return `${prefix}${nextKey}`;
  };
  const updateCustom = (key: string, patch: Partial<CustomLine>) =>
    setCustom((rows) => rows.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  const updateExtra = (key: string, patch: Partial<Extra>) =>
    setExtras((rows) => rows.map((r) => (r.key === key ? { ...r, ...patch } : r)));

  return (
    <div ref={cardRef} className="rounded-lg border border-border bg-card p-4 space-y-4 scroll-mt-4">
      <div className="flex items-center gap-2">
        <DollarSign className="w-4 h-4 text-muted-foreground shrink-0" />
        <span className="text-sm font-medium text-foreground">Batch Cost</span>
      </div>
      <p className="text-xs text-muted-foreground">
        Prices come from your <Link href="/ingredients" className="underline">Ingredients</Link> page, at current prices:
        the preferred supplier, otherwise the cheapest. Type a price for anything without one.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Field label="Start from a recipe">
          <Select
            value={recipeId != null ? String(recipeId) : NONE}
            onValueChange={(v) => setRecipeId(v === NONE ? null : Number(v))}
          >
            <SelectTrigger className="text-sm" aria-label="Recipe"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value={NONE}>No recipe</SelectItem>
              {recipes.map((r) => (
                <SelectItem key={r.id} value={String(r.id)}>{r.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field label={`Batch size (${volumeUnit})`}>
          <Input
            type="number"
            value={batchSize}
            onChange={(e) => setBatchSize(e.target.value)}
            placeholder={metric ? "19" : "5"}
            step={metric ? "0.5" : "0.25"}
            min="0"
          />
        </Field>
      </div>

      {activeRecipe && isMultiVariant(activeRecipe.variants) && (
        <VariantSwitcher available={activeRecipe.variants} value={variant} onChange={(v) => v && setVariant(v)} />
      )}

      {recipeCost.length > 0 && (
        <div className="space-y-1.5">
          {recipeCost.map((line) => (
            <div key={line.key} className="flex items-start justify-between gap-3 text-sm border-b border-border/50 pb-1.5">
              <div className="min-w-0">
                <p className="text-foreground truncate">{line.name}</p>
                <p className="text-xs text-muted-foreground">
                  {amountText(line.amount)} {line.unit}
                  {line.source === "inventory" && line.unitPrice != null && (
                    <> · {formatMoney(line.unitPrice)}/{line.priceUnit}{line.supplier ? ` from ${line.supplier}` : ""}</>
                  )}
                  {line.cost == null && <> · <span className="text-amber-700 dark:text-amber-400">{problemText(line)}</span></>}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {(line.cost == null || line.source === "manual") && (
                  <Input
                    type="number"
                    aria-label={`Price per ${line.unit} for ${line.name}`}
                    placeholder={`$/${line.unit}`}
                    value={manual[line.key] ?? ""}
                    onChange={(e) => setManual((m) => ({ ...m, [line.key]: e.target.value }))}
                    step="0.01"
                    min="0"
                    className="text-sm w-24 h-8"
                  />
                )}
                <span className="w-16 text-right font-medium text-foreground">
                  {line.cost != null ? formatMoney(line.cost) : "—"}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {custom.length > 0 && (
        <div className="space-y-2">
          {custom.map((c) => (
            <div key={c.key} className="grid grid-cols-[1fr_4.5rem_4.5rem_5rem_auto] gap-2 items-center">
              <Input aria-label="Ingredient" placeholder="Ingredient" value={c.name} onChange={(e) => updateCustom(c.key, { name: e.target.value })} className="text-sm h-8" />
              <Input aria-label="Amount" type="number" placeholder="Amount" value={c.amount} onChange={(e) => updateCustom(c.key, { amount: e.target.value })} min="0" className="text-sm h-8" />
              <Input aria-label="Unit" placeholder="Unit" value={c.unit} onChange={(e) => updateCustom(c.key, { unit: e.target.value })} className="text-sm h-8" />
              <Input aria-label="Price per unit" type="number" placeholder="$/unit" value={c.price} onChange={(e) => updateCustom(c.key, { price: e.target.value })} step="0.01" min="0" className="text-sm h-8" />
              <Button size="icon" variant="ghost" className="h-8 w-8" aria-label="Remove line" onClick={() => setCustom((rows) => rows.filter((r) => r.key !== c.key))}>
                <X className="w-3.5 h-3.5" />
              </Button>
            </div>
          ))}
        </div>
      )}

      {extras.length > 0 && (
        <div className="space-y-2">
          {extras.map((e) => (
            <div key={e.key} className="grid grid-cols-[1fr_6rem_auto] gap-2 items-center">
              <Input aria-label="Extra" placeholder="CO₂, starter, power…" value={e.label} onChange={(ev) => updateExtra(e.key, { label: ev.target.value })} className="text-sm h-8" />
              <Input aria-label="Cost" type="number" placeholder="$" value={e.amount} onChange={(ev) => updateExtra(e.key, { amount: ev.target.value })} step="0.01" min="0" className="text-sm h-8" />
              <Button size="icon" variant="ghost" className="h-8 w-8" aria-label="Remove extra" onClick={() => setExtras((rows) => rows.filter((r) => r.key !== e.key))}>
                <X className="w-3.5 h-3.5" />
              </Button>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-center gap-2 flex-wrap">
        <Button size="sm" variant="outline" onClick={() => setCustom((rows) => [...rows, { key: takeKey("c"), name: "", amount: "", unit: metric ? "g" : "oz", price: "" }])}>
          <Plus className="w-3.5 h-3.5 mr-1" />Add ingredient
        </Button>
        <Button size="sm" variant="outline" onClick={() => setExtras((rows) => [...rows, { key: takeKey("e"), label: "", amount: "" }])}>
          <Plus className="w-3.5 h-3.5 mr-1" />Add extra
        </Button>
      </div>

      {anyLines ? (
        <div className="bg-muted/50 rounded-md p-3 space-y-3">
          <div>
            <p className="text-xs text-muted-foreground">{priced.unpriced > 0 ? "Batch total, at least" : "Batch total"}</p>
            <p className="text-xl font-bold text-foreground">{formatMoney(total)}</p>
            {priced.unpriced > 0 && (
              <p className="text-xs text-amber-700 dark:text-amber-400">
                {priced.unpriced} {priced.unpriced === 1 ? "item isn't" : "items aren't"} priced
              </p>
            )}
          </div>
          {serving ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 border-t border-border/50 pt-3">
              {servingRows(serving, system).map((row) => (
                <div key={row.label}>
                  <p className="text-xs text-muted-foreground">{row.label}</p>
                  <p className="text-lg font-semibold text-foreground">{formatMoney(row.value)}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground border-t border-border/50 pt-3">Enter a batch size to see the cost per serving.</p>
          )}
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">Pick a recipe or add ingredients to see what a batch costs.</p>
      )}
    </div>
  );
}
