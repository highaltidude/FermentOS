import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Hop, Plus, X } from "lucide-react";
import {
  useGetRecipe,
  useListInventory,
  useListRecipes,
  getGetRecipeQueryKey,
  type RecipeVariant,
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { FilterChip } from "@/components/ui/filter-chip";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { VariantSwitcher } from "@/components/VariantChips";
import { useFermentTempUnit } from "@/hooks/useFermentTempUnit";
import { useWaterVolumeUnit } from "@/hooks/useWaterVolumeUnit";
import { convertAmount } from "@/lib/batchCost";
import { cToF, fToC } from "@/lib/carbonation";
import {
  additionIbu,
  amountForIbu,
  bittersWith,
  DEFAULT_WHIRLPOOL_C,
  DEFAULT_WHIRLPOOL_MINUTES,
  hopAlphaAcid,
  IBU_FORMULAS,
  type IbuContext,
  type IbuFormula,
} from "@/lib/ibu";
import { scaleFactor, scaleIngredients } from "@/lib/recipeScale";
import { ingredientsForVariant, isMultiVariant } from "@/lib/recipeVariants";
import { LITRES_PER_GALLON } from "@/lib/waterChemistry";

const NONE = "none";
const USES = [
  { value: "boil", label: "Boil" },
  { value: "whirlpool", label: "Whirlpool" },
  { value: "dry_hop", label: "Dry hop" },
] as const;

type Row = { key: string; name: string; amount: string; alphaAcid: string; use: string; minutes: string; temp: string };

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
const round = (n: number, places: number) => Math.round(n * 10 ** places) / 10 ** places;
const amountText = (n: number) => String(round(n, 2));

export function HopCalculator({ initialRecipeId, initialVariant, initialGallons }: {
  initialRecipeId?: number | null;
  initialVariant?: RecipeVariant | null;
  initialGallons?: number | null;
}) {
  const volumeUnit = useWaterVolumeUnit();
  const metric = volumeUnit === "L";
  const weightUnit = metric ? "g" : "oz";
  const tempUnit = useFermentTempUnit();
  const defaultTemp = String(tempUnit === "C" ? DEFAULT_WHIRLPOOL_C : Math.round(cToF(DEFAULT_WHIRLPOOL_C)));

  const { data: recipes = [] } = useListRecipes();
  const { data: inventory = [] } = useListInventory({});

  const [recipeId, setRecipeId] = useState<number | null>(initialRecipeId ?? null);
  const [variant, setVariant] = useState<RecipeVariant | null>(initialVariant ?? null);
  const [batchSize, setBatchSize] = useState("");
  const [gravity, setGravity] = useState("1.050");
  const [formula, setFormula] = useState<IbuFormula>("tinseth");
  const [rows, setRows] = useState<Row[]>([]);
  const [leftOut, setLeftOut] = useState<string[]>([]);
  const [nextKey, setNextKey] = useState(1);
  const [target, setTarget] = useState("");
  const [solveFor, setSolveFor] = useState<string>("");

  const cardRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (initialRecipeId != null) cardRef.current?.scrollIntoView({ block: "start" });
  }, [initialRecipeId]);

  const { data: recipe } = useGetRecipe(recipeId ?? 0, {
    query: { enabled: recipeId != null, queryKey: getGetRecipeQueryKey(recipeId ?? 0) },
  });
  const activeRecipe = recipeId != null && recipe?.id === recipeId ? recipe : undefined;

  // A newly picked recipe brings its version, batch size and OG.
  useEffect(() => {
    if (!activeRecipe) return;
    const gallons = activeRecipe.id === initialRecipeId && initialGallons ? initialGallons : activeRecipe.batchSizeGallons;
    setBatchSize(amountText(metric ? gallons * LITRES_PER_GALLON : gallons));
    if (activeRecipe.originalGravity != null && activeRecipe.originalGravity > 1) {
      setGravity(activeRecipe.originalGravity.toFixed(3));
    }
    setVariant((v) => (isMultiVariant(activeRecipe.variants)
      ? (v && activeRecipe.variants.includes(v) ? v : activeRecipe.variants[0]!)
      : null));
  }, [activeRecipe?.id]);

  // ...and its hops, for the version picked, scaled to the batch size it came with.
  useEffect(() => {
    if (!activeRecipe) return;
    const gallons = activeRecipe.id === initialRecipeId && initialGallons ? initialGallons : activeRecipe.batchSizeGallons;
    const hops = scaleIngredients(
      ingredientsForVariant(activeRecipe.ingredients ?? [], variant),
      scaleFactor(activeRecipe.batchSizeGallons, gallons),
    ).filter((i) => i.type === "hop");
    const loaded: Row[] = [];
    const skipped: string[] = [];
    hops.forEach((h, i) => {
      const amount = convertAmount(h.amount, h.unit, weightUnit);
      const use = USES.some((u) => u.value === h.use) ? h.use! : null;
      if (amount == null || use == null) {
        skipped.push(h.name);
        return;
      }
      const { alphaAcid } = hopAlphaAcid(h, inventory);
      loaded.push({
        key: `r${i}`, name: h.name, amount: amountText(amount), alphaAcid: alphaAcid != null ? String(alphaAcid) : "",
        use, minutes: use === "boil" || use === "whirlpool" ? (h.timingMinutes != null ? String(h.timingMinutes) : "") : "",
        temp: defaultTemp,
      });
    });
    setRows(loaded);
    setLeftOut(skipped);
    setSolveFor("");
  }, [activeRecipe?.id, variant, inventory.length]);

  const sizeVal = num(batchSize);
  const litres = sizeVal > 0 ? (metric ? sizeVal : sizeVal * LITRES_PER_GALLON) : NaN;
  const gravityVal = num(gravity);
  const ctx: IbuContext = { litres, gravity: gravityVal, formula };
  const ready = litres > 0 && gravityVal > 1 && gravityVal < 1.2;

  const toGrams = (amount: number) => convertAmount(amount, weightUnit, "g") ?? NaN;
  const additionOf = (r: Row) => ({
    alphaAcid: num(r.alphaAcid),
    use: r.use,
    minutes: r.minutes.trim() === "" ? null : num(r.minutes),
    tempC: r.temp.trim() === "" ? null : (tempUnit === "C" ? num(r.temp) : fToC(num(r.temp))),
  });
  const rowIbu = (r: Row) => (ready ? additionIbu({ ...additionOf(r), grams: toGrams(num(r.amount)) }, ctx) : 0);
  const ibus = rows.map(rowIbu);
  const total = ibus.reduce((a, b) => a + b, 0);

  const solveRow = rows.find((r) => r.key === solveFor && bittersWith(r.use));
  const solved = useMemo(() => {
    const targetVal = num(target);
    if (!solveRow || !ready || !(targetVal > 0)) return null;
    const others = rows.reduce((sum, r, i) => (r.key === solveRow.key ? sum : sum + ibus[i]!), 0);
    if (others >= targetVal) return { over: true as const, others };
    const grams = amountForIbu(targetVal - others, additionOf(solveRow), ctx);
    if (grams == null) return null;
    return { over: false as const, amount: convertAmount(grams, "g", weightUnit)! };
  }, [target, solveRow, rows, ibus, ready, formula, litres, gravityVal]);

  const takeKey = () => {
    setNextKey((k) => k + 1);
    return `h${nextKey}`;
  };
  const updateRow = (key: string, patch: Partial<Row>) =>
    setRows((current) => current.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  const addRow = () =>
    setRows((current) => [...current, { key: takeKey(), name: "", amount: "", alphaAcid: "", use: "boil", minutes: "60", temp: defaultTemp }]);

  return (
    <div ref={cardRef} className="rounded-lg border border-border bg-card p-4 space-y-4 scroll-mt-4">
      <div className="flex items-center gap-2">
        <Hop className="w-4 h-4 text-muted-foreground shrink-0" />
        <span className="text-sm font-medium text-foreground">Hop Bitterness (IBU)</span>
      </div>
      <p className="text-xs text-muted-foreground">
        Enter each hop addition, or load a recipe&apos;s hops. Whirlpool and hop-stand additions count for less the
        cooler they stand; dry hops add aroma, not bitterness.
      </p>

      <div className="space-y-2">
        <Select value={recipeId != null ? String(recipeId) : NONE} onValueChange={(v) => setRecipeId(v === NONE ? null : Number(v))}>
          <SelectTrigger className="text-sm h-9"><SelectValue placeholder="Load a recipe (optional)" /></SelectTrigger>
          <SelectContent>
            <SelectItem value={NONE}>No recipe</SelectItem>
            {recipes.map((r) => <SelectItem key={r.id} value={String(r.id)}>{r.name}</SelectItem>)}
          </SelectContent>
        </Select>
        {activeRecipe && isMultiVariant(activeRecipe.variants) && (
          <VariantSwitcher available={activeRecipe.variants} value={variant} onChange={setVariant} />
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <Field label={`Batch size (${volumeUnit})`}>
          <Input type="number" min="0" step={metric ? "0.5" : "0.25"} inputMode="decimal" placeholder={metric ? "19" : "5"}
            value={batchSize} onChange={(e) => setBatchSize(e.target.value)} className="text-sm" />
        </Field>
        <Field label="Boil gravity (OG)">
          <Input type="number" min="1" max="1.2" step="0.001" inputMode="decimal" placeholder="1.050"
            value={gravity} onChange={(e) => setGravity(e.target.value)} className="text-sm" />
        </Field>
        <Field label="Formula">
          <div className="flex gap-1.5">
            {IBU_FORMULAS.map((f) => (
              <FilterChip key={f.value} active={formula === f.value} aria-pressed={formula === f.value} onClick={() => setFormula(f.value)}>
                {f.label}
              </FilterChip>
            ))}
          </div>
        </Field>
      </div>

      <div className="space-y-3">
        {rows.map((r, i) => {
          const timed = r.use === "boil" || r.use === "whirlpool";
          return (
            <div key={r.key} className="space-y-2 pb-3 border-b border-border last:border-0">
              <div className="flex gap-2 items-center">
                <Input placeholder="Hop" value={r.name} onChange={(e) => updateRow(r.key, { name: e.target.value })} className="text-sm flex-1 min-w-0" />
                <span className="text-sm font-medium tabular-nums w-20 text-right shrink-0" aria-label={`${r.name || "Hop"} IBU`}>
                  {bittersWith(r.use) ? `${round(ibus[i]!, 1)} IBU` : "—"}
                </span>
                <button type="button" onClick={() => setRows((current) => current.filter((x) => x.key !== r.key))}
                  className="shrink-0 text-muted-foreground hover:text-destructive p-1" aria-label={`Remove ${r.name || "hop"}`}>
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                <Field label={`Amount (${weightUnit})`}>
                  <Input type="number" min="0" step={metric ? "1" : "0.25"} inputMode="decimal" value={r.amount}
                    onChange={(e) => updateRow(r.key, { amount: e.target.value })} className="text-sm" />
                </Field>
                <Field label="Alpha acid %">
                  <Input type="number" min="0" max="100" step="0.1" inputMode="decimal" value={r.alphaAcid}
                    onChange={(e) => updateRow(r.key, { alphaAcid: e.target.value })} className="text-sm" />
                </Field>
                <Field label="Use">
                  <Select value={r.use} onValueChange={(v) => updateRow(r.key, { use: v })}>
                    <SelectTrigger className="text-sm h-9"><SelectValue /></SelectTrigger>
                    <SelectContent>{USES.map((u) => <SelectItem key={u.value} value={u.value}>{u.label}</SelectItem>)}</SelectContent>
                  </Select>
                </Field>
                {timed && (
                  <Field label={r.use === "whirlpool" ? "Stand (min)" : "Min left in boil"}>
                    <Input type="number" min="0" step="1" inputMode="numeric" value={r.minutes}
                      placeholder={r.use === "whirlpool" ? String(DEFAULT_WHIRLPOOL_MINUTES) : "60"}
                      onChange={(e) => updateRow(r.key, { minutes: e.target.value })} className="text-sm" />
                  </Field>
                )}
                {r.use === "whirlpool" && (
                  <Field label={`Stand temp (°${tempUnit})`}>
                    <Input type="number" step="1" inputMode="numeric" value={r.temp} placeholder={defaultTemp}
                      onChange={(e) => updateRow(r.key, { temp: e.target.value })} className="text-sm" />
                  </Field>
                )}
              </div>
            </div>
          );
        })}
        <Button type="button" variant="outline" size="sm" onClick={addRow}>
          <Plus className="w-3.5 h-3.5 mr-1" />Add hop
        </Button>
        {leftOut.length > 0 && (
          <p className="text-xs text-muted-foreground">
            Not loaded, because the amount isn&apos;t a weight or the use isn&apos;t boil, whirlpool or dry hop: {leftOut.join(", ")}.
          </p>
        )}
      </div>

      <div className="bg-muted/50 rounded-md p-3 space-y-2">
        <div className="flex items-baseline justify-between">
          <span className="text-sm text-muted-foreground">Total bitterness</span>
          <span className="text-2xl font-semibold tabular-nums">{ready ? `${round(total, 1)} IBU` : "—"}</span>
        </div>
        {!ready && <p className="text-xs text-muted-foreground">Enter a batch size and a gravity between 1.000 and 1.200.</p>}
        {ready && rows.some((r) => bittersWith(r.use) && !(num(r.alphaAcid) > 0)) && (
          <p className="text-xs text-amber-600 dark:text-amber-400">A hop with no alpha acid counts as 0 IBU.</p>
        )}
      </div>

      {rows.some((r) => bittersWith(r.use)) && (
        <div className="space-y-2">
          <span className="text-xs font-medium text-muted-foreground">Work backwards</span>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Target IBU">
              <Input type="number" min="0" step="1" inputMode="numeric" value={target} onChange={(e) => setTarget(e.target.value)} className="text-sm" />
            </Field>
            <Field label="By changing">
              <Select value={solveRow?.key ?? ""} onValueChange={setSolveFor}>
                <SelectTrigger className="text-sm h-9"><SelectValue placeholder="Pick a hop" /></SelectTrigger>
                <SelectContent>
                  {rows.filter((r) => bittersWith(r.use)).map((r) => (
                    <SelectItem key={r.key} value={r.key}>
                      {(r.name || "Hop")} · {r.use === "whirlpool" ? "whirlpool" : `${r.minutes || "?"} min`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </div>
          {solved && solveRow && (
            <p className="text-sm">
              {solved.over
                ? `The other hops already give ${round(solved.others, 1)} IBU, more than the target.`
                : `Use ${amountText(solved.amount)} ${weightUnit} of ${solveRow.name || "this hop"} for ${round(num(target), 1)} IBU in all.`}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
