import { useState } from "react";
import { Check, Gauge, Pencil, Plus, Star, Trash2, X } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListEquipmentProfiles,
  useCreateEquipmentProfile,
  useUpdateEquipmentProfile,
  useDeleteEquipmentProfile,
  getListEquipmentProfilesQueryKey,
  type EquipmentProfile,
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useWaterVolumeUnit } from "@/hooks/useWaterVolumeUnit";
import { getErrorMessage } from "@/lib/utils";
import { LITRES_PER_GALLON } from "@/lib/waterChemistry";
import { brewhouseVolumes, galIn } from "@/lib/brewhouseVolumes";

type Unit = "gal" | "L";

const toGal = (value: number, unit: Unit) => (unit === "gal" ? value : value / LITRES_PER_GALLON);

interface ProfileForm {
  name: string;
  batchSize: string;
  efficiencyPercent: string;
  boilOffPerHour: string;
  trubLoss: string;
  boilTimeMinutes: string;
  notes: string;
}

// Starting values from the usual rules of thumb, in the unit shown.
const emptyForm = (unit: Unit): ProfileForm => ({
  name: "",
  batchSize: unit === "gal" ? "5.5" : "20",
  efficiencyPercent: "72",
  boilOffPerHour: unit === "gal" ? "1" : "3.5",
  trubLoss: unit === "gal" ? "0.5" : "1.5",
  boilTimeMinutes: "60",
  notes: "",
});

const formOf = (p: EquipmentProfile, unit: Unit): ProfileForm => ({
  name: p.name,
  batchSize: String(galIn(p.batchSizeGallons, unit)),
  efficiencyPercent: String(p.efficiencyPercent),
  boilOffPerHour: String(galIn(p.boilOffGallonsPerHour, unit)),
  trubLoss: String(galIn(p.trubLossGallons, unit)),
  boilTimeMinutes: String(p.boilTimeMinutes),
  notes: p.notes ?? "",
});

/** The form as an API body, or an error message for the first bad field. */
function bodyOf(form: ProfileForm, unit: Unit) {
  const num = (s: string) => (s.trim() === "" ? NaN : Number(s));
  const batch = num(form.batchSize);
  const eff = num(form.efficiencyPercent);
  const boilOff = num(form.boilOffPerHour);
  const trub = num(form.trubLoss);
  const boilTime = num(form.boilTimeMinutes);
  if (!form.name.trim()) return "Give the profile a name";
  if (!(batch > 0)) return "Batch volume must be more than 0";
  if (!(eff > 0 && eff <= 100)) return "Efficiency must be between 0 and 100%";
  if (!(boilOff >= 0)) return "Boil off can't be negative";
  if (!(trub >= 0)) return "Trub/chiller loss can't be negative";
  if (!(Number.isInteger(boilTime) && boilTime >= 0)) return "Boil time must be a whole number of minutes";
  return {
    name: form.name.trim(),
    batchSizeGallons: toGal(batch, unit),
    efficiencyPercent: eff,
    boilOffGallonsPerHour: toGal(boilOff, unit),
    trubLossGallons: toGal(trub, unit),
    boilTimeMinutes: boilTime,
    notes: form.notes.trim() || null,
  };
}

function Field({ label, hint, children, wide }: { label: string; hint?: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className={wide ? "col-span-2" : undefined}>
      <label className="text-xs text-muted-foreground mb-1 block">{label}</label>
      {children}
      {hint && <p className="text-[11px] text-muted-foreground mt-1">{hint}</p>}
    </div>
  );
}

function ProfileEditor({ form, setForm, unit, isEdit, isPending, onSubmit, onCancel }: {
  form: ProfileForm;
  setForm: (f: ProfileForm) => void;
  unit: Unit;
  isEdit: boolean;
  isPending: boolean;
  onSubmit: (e: React.FormEvent) => void;
  onCancel: () => void;
}) {
  const set = (k: keyof ProfileForm) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value });
  return (
    <form onSubmit={onSubmit} className="bg-muted/50 rounded-lg p-4 space-y-3 border border-border">
      <div className="grid grid-cols-2 gap-3">
        <Field label="Name *" wide>
          <Input placeholder="e.g., 5 gal kettle on the stove" value={form.name} onChange={set("name")} />
        </Field>
        <Field label={`Batch volume (${unit}) *`} hint="What goes into the fermenter">
          <Input type="number" step="0.1" min="0" value={form.batchSize} onChange={set("batchSize")} />
        </Field>
        <Field label="Brewhouse efficiency (%) *" hint="Start with 72% if unsure, then adjust after your first brew">
          <Input type="number" step="0.1" min="0" max="100" value={form.efficiencyPercent} onChange={set("efficiencyPercent")} />
        </Field>
        <Field label={`Boil off (${unit}/hr) *`} hint={unit === "gal" ? "Typically about 1 gal/hr" : "Typically 3–4 L/hr"}>
          <Input type="number" step="0.01" min="0" value={form.boilOffPerHour} onChange={set("boilOffPerHour")} />
        </Field>
        <Field label={`Trub/chiller loss (${unit}) *`} hint={unit === "gal" ? "Left in the kettle, typically about 0.5 gal" : "Left in the kettle, typically 1–2 L"}>
          <Input type="number" step="0.01" min="0" value={form.trubLoss} onChange={set("trubLoss")} />
        </Field>
        <Field label="Boil time (min) *" hint="How long you usually boil">
          <Input type="number" step="1" min="0" value={form.boilTimeMinutes} onChange={set("boilTimeMinutes")} />
        </Field>
        <Field label="Notes" wide>
          <Textarea rows={2} value={form.notes} onChange={set("notes")} placeholder="Optional" />
        </Field>
      </div>
      <div className="flex gap-2 justify-end">
        <Button type="button" variant="ghost" size="sm" onClick={onCancel}><X className="w-3.5 h-3.5" /></Button>
        <Button type="submit" size="sm" disabled={isPending}>
          <Check className="w-3.5 h-3.5 mr-1" />{isEdit ? "Save" : "Add"}
        </Button>
      </div>
    </form>
  );
}

/** Brewhouse profiles on the Equipment page: the numbers recipes take their volumes from. */
export function EquipmentProfilesSection() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const unit = useWaterVolumeUnit();
  const [editingId, setEditingId] = useState<number | "new" | null>(null);
  const [form, setForm] = useState<ProfileForm>(() => emptyForm(unit));

  const { data: profiles, isLoading } = useListEquipmentProfiles({ query: { queryKey: getListEquipmentProfilesQueryKey() } });
  const refresh = () => qc.invalidateQueries({ queryKey: getListEquipmentProfilesQueryKey() });
  const onError = (err: unknown) => toast({ title: "Couldn't save the profile", description: getErrorMessage(err), variant: "destructive" });

  const create = useCreateEquipmentProfile({
    mutation: { onSuccess: () => { refresh(); setEditingId(null); toast({ title: "Profile added" }); }, onError },
  });
  const update = useUpdateEquipmentProfile({
    mutation: { onSuccess: () => { refresh(); setEditingId(null); }, onError },
  });
  const remove = useDeleteEquipmentProfile({
    mutation: { onSuccess: () => { refresh(); toast({ title: "Profile removed" }); }, onError },
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const body = bodyOf(form, unit);
    if (typeof body === "string") { toast({ title: body, variant: "destructive" }); return; }
    if (editingId === "new") create.mutate({ data: body });
    else if (editingId != null) update.mutate({ id: editingId, data: body });
  };

  const editor = (isEdit: boolean) => (
    <ProfileEditor form={form} setForm={setForm} unit={unit} isEdit={isEdit}
      isPending={create.isPending || update.isPending} onSubmit={submit} onCancel={() => setEditingId(null)} />
  );

  return (
    <section className="space-y-2">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-foreground flex items-center gap-1.5"><Gauge className="w-4 h-4" />Brewhouse profiles</h2>
          <p className="text-xs text-muted-foreground mt-0.5">Batch volume, efficiency and losses for your setup. New recipes start from the default.</p>
        </div>
        <Button size="sm" variant="outline" onClick={() => { setForm(emptyForm(unit)); setEditingId("new"); }}>
          <Plus className="w-4 h-4 mr-1.5" />Add Profile
        </Button>
      </div>

      {editingId === "new" && editor(false)}

      {isLoading ? (
        <Skeleton className="h-20 rounded-lg" />
      ) : profiles && profiles.length > 0 ? (
        profiles.map((p) => {
          if (editingId === p.id) return <div key={p.id}>{editor(true)}</div>;
          const v = brewhouseVolumes(p.batchSizeGallons, p);
          return (
            <div key={p.id} className="bg-card border border-card-border rounded-lg px-4 py-3.5 flex items-start gap-4 hover:border-primary/30 transition-colors group">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className="text-sm font-semibold text-foreground">{p.name}</span>
                  {p.isDefault && <span className="text-xs px-1.5 py-0.5 rounded border font-medium border-primary/40 text-primary">Default</span>}
                </div>
                <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
                  <span><span className="text-foreground/80 font-medium">{galIn(p.batchSizeGallons, unit)} {unit}</span> batch</span>
                  <span><span className="text-foreground/80 font-medium">{p.efficiencyPercent}%</span> efficiency</span>
                  <span><span className="text-foreground/80 font-medium">{galIn(p.boilOffGallonsPerHour, unit)} {unit}/hr</span> boil off</span>
                  <span><span className="text-foreground/80 font-medium">{galIn(p.trubLossGallons, unit)} {unit}</span> trub/chiller loss</span>
                  <span><span className="text-foreground/80 font-medium">{p.boilTimeMinutes} min</span> boil</span>
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  Pre-boil {galIn(v.preBoilGallons, unit)} {unit} → post-boil {galIn(v.postBoilGallons, unit)} {unit} → fermenter {galIn(v.fermenterGallons, unit)} {unit}
                </div>
                {p.notes && <p className="text-xs text-muted-foreground mt-1">{p.notes}</p>}
              </div>
              <div className="flex gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100 transition-opacity shrink-0">
                {!p.isDefault && (
                  <button title="Make default" onClick={() => update.mutate({ id: p.id, data: { isDefault: true } })} className="p-1.5 text-muted-foreground hover:text-foreground transition-colors rounded">
                    <Star className="w-3.5 h-3.5" />
                  </button>
                )}
                <button title="Edit" onClick={() => { setForm(formOf(p, unit)); setEditingId(p.id); }} className="p-1.5 text-muted-foreground hover:text-foreground transition-colors rounded">
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button title="Delete" onClick={() => { if (confirm(`Delete "${p.name}"? Recipes using it keep their batch size and efficiency.`)) remove.mutate({ id: p.id }); }} className="p-1.5 text-muted-foreground hover:text-destructive transition-colors rounded">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })
      ) : editingId !== "new" && (
        <div className="bg-card border border-card-border rounded-lg py-8 text-center">
          <p className="text-sm font-medium text-foreground mb-1">No brewhouse profile yet</p>
          <p className="text-xs text-muted-foreground">Add one so recipes can work out pre- and post-boil volumes for your kettle.</p>
        </div>
      )}
    </section>
  );
}
