import { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Plus, X } from "lucide-react";
import { useCreateRecipe, useAddRecipeIngredient, useAddRecipeStep, useDeleteRecipe, useListInventory, useListEquipmentProfiles, getListEquipmentProfilesQueryKey, type IngredientType, type IngredientUse, type StepPhase } from "@workspace/api-client-react";
import { EquipmentProfileSelect, recipeFieldsFrom } from "@/components/EquipmentProfileSelect";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { invalidateRecipeLists } from "@/lib/queryInvalidation";
import { apiErrorMessage } from "@/lib/inventoryShortage";
import { IngredientNameCombobox } from "@/components/IngredientNameCombobox";
import { StyleSelect } from "@/components/StyleSelect";
import { TempRangeFields } from "@/components/TempRangeFields";
import { useFermentTempUnit } from "@/hooks/useFermentTempUnit";
import { INGREDIENT_TYPES, INGREDIENT_USES, STEP_PHASES, hasTimingField, timingFields, timingPlaceholder, alphaAcidField } from "@/lib/ingredients";

interface PendingIngredient {
  name: string;
  type: string;
  amount: string;
  unit: string;
  use: string;
  /** Minutes left in the boil when it goes in. Only used for boil and whirlpool. */
  timingMinutes: string;
  /** Hops only: alpha acid %. */
  alphaAcid: string;
  notes: string;
}

interface PendingStep {
  body: string;
  phase: string;
  durationMinutes: string;
}

const emptyIngredient = (): PendingIngredient => ({ name: "", type: "malt", amount: "", unit: "lbs", use: "", timingMinutes: "", alphaAcid: "", notes: "" });
const emptyStep = (): PendingStep => ({ body: "", phase: "", durationMinutes: "" });

export default function NewRecipe() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const qc = useQueryClient();

  const [form, setForm] = useState({
    name: "", style: "", batchSizeGallons: "5.5", originalGravity: "", finalGravity: "", abv: "", ibu: "",
    colorSrm: "", estimatedBrewTimeMinutes: "", efficiencyPercent: "", caloriesPerServing: "", notes: "",
    daysPlanned: "", daysBrewing: "", daysFermenting: "", daysConditioning: "", daysPackaged: "",
    fermentTempMin: "", fermentTempMax: "", fermentTempIdeal: "",
    conditionTempMin: "", conditionTempMax: "", conditionTempIdeal: "",
  });
  const tempUnit = useFermentTempUnit();

  // A new recipe starts from the default brewhouse profile, once it loads.
  const { data: profiles = [] } = useListEquipmentProfiles({ query: { queryKey: getListEquipmentProfilesQueryKey() } });
  const [profileId, setProfileId] = useState<number | null>(null);
  const [profilePicked, setProfilePicked] = useState(false);
  useEffect(() => {
    if (profilePicked) return;
    const preset = profiles.find((p) => p.isDefault);
    if (!preset) return;
    setProfilePicked(true);
    setProfileId(preset.id);
    setForm((f) => ({ ...f, ...recipeFieldsFrom(preset) }));
  }, [profiles, profilePicked]);

  const [ingredients, setIngredients] = useState<PendingIngredient[]>([emptyIngredient()]);
  const [steps, setSteps] = useState<PendingStep[]>([emptyStep()]);

  const { data: inventoryItems = [] } = useListInventory({});

  const createMutation = useCreateRecipe();
  const addIngredientMutation = useAddRecipeIngredient();
  const addStepMutation = useAddRecipeStep();
  const deleteRecipeMutation = useDeleteRecipe();

  const addIngredientRow = () => setIngredients([...ingredients, emptyIngredient()]);
  const removeIngredientRow = (i: number) => setIngredients(ingredients.filter((_, idx) => idx !== i));
  const updateIngredient = (i: number, field: keyof PendingIngredient, value: string) => {
    const updated = [...ingredients];
    updated[i] = { ...updated[i], [field]: value };
    setIngredients(updated);
  };

  const addStepRow = () => setSteps([...steps, emptyStep()]);
  const removeStepRow = (i: number) => setSteps(steps.filter((_, idx) => idx !== i));
  const updateStep = (i: number, field: keyof PendingStep, value: string) => {
    const updated = [...steps];
    updated[i] = { ...updated[i], [field]: value };
    setSteps(updated);
  };

  // Held from the first request until the last ingredient and step are in,
  // not just while the recipe itself is being created, so a second click
  // can't start a second recipe.
  const submittingRef = useRef(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;
    submittingRef.current = true;
    setSubmitting(true);
    try {
      await submitRecipe();
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const submitRecipe = async () => {
    if (!form.name || !form.style || !form.batchSizeGallons) {
      toast({ title: "Name, style, and batch size are required", variant: "destructive" });
      return;
    }

    const recipe = await createMutation.mutateAsync({
      data: {
        name: form.name,
        style: form.style,
        batchSizeGallons: Number(form.batchSizeGallons),
        originalGravity: form.originalGravity ? Number(form.originalGravity) : undefined,
        finalGravity: form.finalGravity ? Number(form.finalGravity) : undefined,
        abv: form.abv ? Number(form.abv) : undefined,
        ibu: form.ibu ? Number(form.ibu) : undefined,
        colorSrm: form.colorSrm ? Number(form.colorSrm) : undefined,
        estimatedBrewTimeMinutes: form.estimatedBrewTimeMinutes ? Number(form.estimatedBrewTimeMinutes) : undefined,
        efficiencyPercent: form.efficiencyPercent ? Number(form.efficiencyPercent) : undefined,
        equipmentProfileId: profileId,
        caloriesPerServing: form.caloriesPerServing ? Number(form.caloriesPerServing) : undefined,
        notes: form.notes || undefined,
        fermentTempMin: form.fermentTempMin ? Number(form.fermentTempMin) : undefined,
        fermentTempMax: form.fermentTempMax ? Number(form.fermentTempMax) : undefined,
        fermentTempIdeal: form.fermentTempIdeal ? Number(form.fermentTempIdeal) : undefined,
        conditionTempMin: form.conditionTempMin ? Number(form.conditionTempMin) : undefined,
        conditionTempMax: form.conditionTempMax ? Number(form.conditionTempMax) : undefined,
        conditionTempIdeal: form.conditionTempIdeal ? Number(form.conditionTempIdeal) : undefined,
        daysPlanned: form.daysPlanned ? Number(form.daysPlanned) : undefined,
        daysBrewing: form.daysBrewing ? Number(form.daysBrewing) : undefined,
        daysFermenting: form.daysFermenting ? Number(form.daysFermenting) : undefined,
        daysConditioning: form.daysConditioning ? Number(form.daysConditioning) : undefined,
        daysPackaged: form.daysPackaged ? Number(form.daysPackaged) : undefined,
      },
    }).catch((err: unknown) => {
      toast({ title: "Couldn't create the recipe", description: apiErrorMessage(err) ?? "Please try again", variant: "destructive" });
      return null;
    });
    if (!recipe) return;

    const validIngredients = ingredients.filter((i) => i.name && i.amount);
    const validSteps = steps.filter((s) => s.body.trim());
    try {
      for (const ing of validIngredients) {
        await addIngredientMutation.mutateAsync({
          id: recipe.id,
          data: {
            name: ing.name,
            type: ing.type as IngredientType,
            amount: Number(ing.amount),
            unit: ing.unit,
            use: (ing.use || undefined) as IngredientUse | undefined,
            ...timingFields(ing.use, ing.timingMinutes),
            alphaAcid: alphaAcidField(ing.type, ing.alphaAcid) ?? undefined,
            notes: ing.notes || undefined,
          },
        });
      }
      for (let i = 0; i < validSteps.length; i++) {
        const step = validSteps[i]!;
        await addStepMutation.mutateAsync({
          id: recipe.id,
          data: {
            body: step.body.trim(),
            phase: (step.phase || undefined) as StepPhase | undefined,
            durationMinutes: step.durationMinutes ? Number(step.durationMinutes) : undefined,
            position: i + 1,
          },
        });
      }
    } catch (err) {
      // Roll back the partially-created recipe so the user can retry cleanly.
      try {
        await deleteRecipeMutation.mutateAsync({ id: recipe.id });
      } catch {
        // Ignore rollback failure; surface the original error below.
      }
      toast({
        title: "Could not save all recipe details",
        description: "The recipe was rolled back. Please try again.",
        variant: "destructive",
      });
      return;
    }

    invalidateRecipeLists(qc);
    toast({ title: "Recipe created!" });
    navigate(`/recipes/${recipe.id}`);
  };

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-5">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate("/recipes")} className="text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <h1 className="text-xl font-bold text-foreground">New Recipe</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="bg-card border border-card-border rounded-lg p-4 space-y-3">
          <h2 className="text-sm font-semibold text-foreground mb-3">Recipe Details</h2>
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2"><label className="text-xs text-muted-foreground mb-1 block">Recipe Name *</label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g., Pacific IPA" /></div>
            <div className="col-span-2"><label className="text-xs text-muted-foreground mb-1 block">Style *</label>
              <StyleSelect value={form.style} onChange={(v) => setForm({ ...form, style: v })} fallbackPlaceholder="e.g., American IPA (add styles in Settings)" /></div>
            <div className="col-span-2"><label className="text-xs text-muted-foreground mb-1 block">Brewhouse Profile</label>
              <EquipmentProfileSelect profiles={profiles} value={profileId} onPick={(p) => {
                setProfilePicked(true);
                setProfileId(p?.id ?? null);
                if (p) setForm({ ...form, ...recipeFieldsFrom(p) });
              }} /></div>
            <div><label className="text-xs text-muted-foreground mb-1 block">Batch Size (gal) *</label>
              <Input type="number" step="0.1" value={form.batchSizeGallons} onChange={(e) => setForm({ ...form, batchSizeGallons: e.target.value })} /></div>
            <div><label className="text-xs text-muted-foreground mb-1 block">Color (SRM)</label>
              <Input type="number" step="0.1" value={form.colorSrm} onChange={(e) => setForm({ ...form, colorSrm: e.target.value })} placeholder="e.g., 8" /></div>
            <div><label className="text-xs text-muted-foreground mb-1 block">Original Gravity</label>
              <Input type="number" step="0.001" value={form.originalGravity} onChange={(e) => setForm({ ...form, originalGravity: e.target.value })} placeholder="1.065" /></div>
            <div><label className="text-xs text-muted-foreground mb-1 block">Final Gravity</label>
              <Input type="number" step="0.001" value={form.finalGravity} onChange={(e) => setForm({ ...form, finalGravity: e.target.value })} placeholder="1.012" /></div>
            <div><label className="text-xs text-muted-foreground mb-1 block">ABV %</label>
              <Input type="number" step="0.1" value={form.abv} onChange={(e) => setForm({ ...form, abv: e.target.value })} placeholder="6.9" /></div>
            <div><label className="text-xs text-muted-foreground mb-1 block">IBU</label>
              <Input type="number" value={form.ibu} onChange={(e) => setForm({ ...form, ibu: e.target.value })} placeholder="65" /></div>
            <div><label className="text-xs text-muted-foreground mb-1 block">Brew Time (min)</label>
              <Input type="number" min="0" value={form.estimatedBrewTimeMinutes} onChange={(e) => setForm({ ...form, estimatedBrewTimeMinutes: e.target.value })} placeholder="e.g., 270" /></div>
            <div><label className="text-xs text-muted-foreground mb-1 block">Efficiency %</label>
              <Input type="number" step="0.1" min="0" max="100" value={form.efficiencyPercent} onChange={(e) => setForm({ ...form, efficiencyPercent: e.target.value })} placeholder="e.g., 75" /></div>
            <div><label className="text-xs text-muted-foreground mb-1 block">Cal/Serving</label>
              <Input type="number" min="0" value={form.caloriesPerServing} onChange={(e) => setForm({ ...form, caloriesPerServing: e.target.value })} placeholder="e.g., 180" /></div>
          </div>
          <div><label className="text-xs text-muted-foreground mb-1 block">Notes</label>
            <Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={3} placeholder="Brew notes, tips, observations..." /></div>
        </div>

        <div className="bg-card border border-card-border rounded-lg p-4 space-y-3">
          <div>
            <h2 className="text-sm font-semibold text-foreground">Stage Estimates</h2>
            <p className="text-xs text-muted-foreground mt-0.5">Optional — estimated days spent in each stage</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {([
              { key: "daysPlanned", label: "Planned" },
              { key: "daysBrewing", label: "Brewing" },
              { key: "daysFermenting", label: "Fermenting" },
              { key: "daysConditioning", label: "Conditioning" },
              { key: "daysPackaged", label: "Packaged" },
            ] as const).map(({ key, label }) => (
              <div key={key}>
                <label className="text-xs text-muted-foreground mb-1 block">{label} (days)</label>
                <Input type="number" min="0" value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} placeholder="—" />
              </div>
            ))}
          </div>
        </div>

        <div className="bg-card border border-card-border rounded-lg p-4 space-y-3">
          <div>
            <h2 className="text-sm font-semibold text-foreground">Fermentation Temperature</h2>
            <p className="text-xs text-muted-foreground mt-0.5">Optional — used for alerts and deviation tracking</p>
          </div>
          <TempRangeFields prefix="fermentTemp" values={form} unit={tempUnit} onChange={(p) => setForm({ ...form, ...p })} />
        </div>

        <div className="bg-card border border-card-border rounded-lg p-4 space-y-3">
          <div>
            <h2 className="text-sm font-semibold text-foreground">Conditioning Temperature</h2>
            <p className="text-xs text-muted-foreground mt-0.5">Optional — used for alerts while conditioning. Leave blank for no temperature alerts in that stage.</p>
          </div>
          <TempRangeFields prefix="conditionTemp" values={form} unit={tempUnit} onChange={(p) => setForm({ ...form, ...p })} />
        </div>

        <div className="bg-card border border-card-border rounded-lg p-4 space-y-3">
          <h2 className="text-sm font-semibold text-foreground">Ingredients</h2>
          {ingredients.map((ing, i) => (
            <div key={i} className="space-y-2 pb-3 border-b border-border last:border-0 last:pb-0">
              <div className="flex gap-2 items-center">
                <IngredientNameCombobox
                  className="flex-1 min-w-0"
                  value={ing.name}
                  onChange={(v) => updateIngredient(i, "name", v)}
                  onSelect={(item) => {
                    const updated = [...ingredients];
                    updated[i] = {
                      ...updated[i], name: item.name, type: item.type, unit: item.unit,
                      ...(item.type === "hop" && item.alphaAcid != null ? { alphaAcid: String(item.alphaAcid) } : {}),
                    };
                    setIngredients(updated);
                  }}
                  suggestions={inventoryItems}
                />
                <button type="button" onClick={() => removeIngredientRow(i)} className="shrink-0 text-muted-foreground hover:text-destructive transition-colors p-1">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Input className="text-sm" placeholder="Amount" type="number" step="0.01" value={ing.amount} onChange={(e) => updateIngredient(i, "amount", e.target.value)} />
                <Input className="text-sm" placeholder="Unit (lbs, oz…)" value={ing.unit} onChange={(e) => updateIngredient(i, "unit", e.target.value)} />
                <Select value={ing.type} onValueChange={(v) => updateIngredient(i, "type", v)}>
                  <SelectTrigger className="text-sm h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>{INGREDIENT_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                </Select>
                <Select value={ing.use} onValueChange={(v) => updateIngredient(i, "use", v)}>
                  <SelectTrigger className="text-sm h-9"><SelectValue placeholder="Use" /></SelectTrigger>
                  <SelectContent>{INGREDIENT_USES.map((u) => <SelectItem key={u} value={u}>{u.replace("_", " ")}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              {hasTimingField(ing.use) && (
                <Input
                  className="text-sm" type="number" min="0" step="1" inputMode="numeric"
                  placeholder={timingPlaceholder(ing.use)}
                  value={ing.timingMinutes} onChange={(e) => updateIngredient(i, "timingMinutes", e.target.value)}
                />
              )}
              {ing.type === "hop" && (
                <Input
                  className="text-sm" type="number" min="0" max="100" step="0.1" inputMode="decimal"
                  placeholder="Alpha acid % (optional, for IBU)" aria-label="Alpha acid %"
                  value={ing.alphaAcid} onChange={(e) => updateIngredient(i, "alphaAcid", e.target.value)}
                />
              )}
              <Input className="text-sm" placeholder="Notes (optional)" value={ing.notes} onChange={(e) => updateIngredient(i, "notes", e.target.value)} />
            </div>
          ))}
          <Button type="button" variant="outline" size="sm" onClick={addIngredientRow}>
            <Plus className="w-3.5 h-3.5 mr-1" />Add Ingredient
          </Button>
        </div>

        <div className="bg-card border border-card-border rounded-lg p-4 space-y-3">
          <div>
            <h2 className="text-sm font-semibold text-foreground">Brewing Steps</h2>
            <p className="text-xs text-muted-foreground mt-0.5">Step-by-step instructions in the order you'll perform them</p>
          </div>
          {steps.map((step, i) => (
            <div key={i} className="space-y-2 pb-3 border-b border-border last:border-0 last:pb-0">
              <div className="flex gap-2 items-start">
                <div className="shrink-0 w-7 h-9 flex items-center justify-center rounded bg-muted text-xs font-semibold text-muted-foreground">
                  {i + 1}
                </div>
                <Textarea
                  className="flex-1 text-sm min-w-0"
                  rows={2}
                  placeholder="Describe this step (e.g., Mash grains at 152°F for 60 minutes)"
                  value={step.body}
                  onChange={(e) => updateStep(i, "body", e.target.value)}
                />
                <button type="button" onClick={() => removeStepRow(i)} className="shrink-0 text-muted-foreground hover:text-destructive transition-colors p-1 mt-1">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2 ml-9">
                <Select value={step.phase} onValueChange={(v) => updateStep(i, "phase", v)}>
                  <SelectTrigger className="text-sm h-9"><SelectValue placeholder="Phase (optional)" /></SelectTrigger>
                  <SelectContent>{STEP_PHASES.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
                </Select>
                <Input
                  className="text-sm"
                  type="number"
                  min="0"
                  placeholder="Duration (min, optional)"
                  value={step.durationMinutes}
                  onChange={(e) => updateStep(i, "durationMinutes", e.target.value)}
                />
              </div>
            </div>
          ))}
          <Button type="button" variant="outline" size="sm" onClick={addStepRow}>
            <Plus className="w-3.5 h-3.5 mr-1" />Add Step
          </Button>
        </div>

        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={() => navigate("/recipes")}>Cancel</Button>
          <Button type="submit" disabled={submitting}>{submitting ? "Creating…" : "Create Recipe"}</Button>
        </div>
      </form>
    </div>
  );
}
