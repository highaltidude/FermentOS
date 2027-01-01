import { useState } from "react";
import { textOrNull } from "@/lib/formValues";
import { Plus, Search, Package, Pencil, Trash2, Check, X, Star, ExternalLink } from "lucide-react";
import { useListInventory, useCreateInventoryItem, useUpdateInventoryItem, useDeleteInventoryItem, getListInventoryQueryKey, useGetUnitSystem, getGetUnitSystemQueryKey, type UnitSystem, type InventorySupplier } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { FilterChip } from "@/components/ui/filter-chip";
import { useToast } from "@/hooks/use-toast";
import { INGREDIENT_TYPES, INGREDIENT_TYPE_COLORS, alphaAcidField, alphaAcidLabel } from "@/lib/ingredients";
import { parseLocalDate } from "@/lib/format";
import { VARIANT_OPTIONS as MALT_TYPES } from "@/lib/recipeVariants";
const UNITS_BY_SYSTEM: Record<UnitSystem, string[]> = {
  imperial: ["lbs", "oz", "gal", "qt", "pt", "fl oz", "tsp", "tbsp", "pkg", "each"],
  metric:   ["kg", "g", "L", "mL", "tsp", "tbsp", "pkg", "each"],
  both:     ["lbs", "oz", "kg", "g", "gal", "qt", "pt", "fl oz", "L", "mL", "tsp", "tbsp", "pkg", "each"],
};

function useUnitOptions(): { unitOptions: string[]; defaultUnit: string } {
  const { data } = useGetUnitSystem({
    query: { staleTime: 0, queryKey: getGetUnitSystemQueryKey() },
  });
  const unitOptions = UNITS_BY_SYSTEM[data?.system || "imperial"];
  return { unitOptions, defaultUnit: unitOptions[0] };
}

type SupplierFormRow = { name: string; price: string; url: string; preferred: boolean };

const emptySupplier = (): SupplierFormRow => ({ name: "", price: "", url: "", preferred: false });

const emptyForm = (defaultUnit = "lbs") => ({
  name: "", type: "malt", maltType: "", alphaAcid: "", amount: "", unit: defaultUnit,
  purchasedDate: "", expiryDate: "", suppliers: [] as SupplierFormRow[], notes: "",
});

type InventoryFormData = ReturnType<typeof emptyForm>;

const toSupplierForm = (suppliers: InventorySupplier[]): SupplierFormRow[] =>
  suppliers.map((s) => ({
    name: s.name,
    price: s.price != null ? String(s.price) : "",
    url: s.url ?? "",
    preferred: !!s.preferred,
  }));

const fromSupplierForm = (rows: SupplierFormRow[]): InventorySupplier[] =>
  rows
    .filter((r) => r.name.trim())
    .map((r) => ({
      name: r.name.trim(),
      price: r.price ? Number(r.price) : null,
      url: r.url.trim() || null,
      preferred: r.preferred,
    }));

// The supplier shown on an item's row: the preferred one, otherwise the
// cheapest with a price, otherwise the first.
function displaySupplier(suppliers: InventorySupplier[]): InventorySupplier | undefined {
  const priced = suppliers.filter((s) => s.price != null);
  const cheapest = priced.length
    ? priced.reduce((min, s) => (s.price! < min.price! ? s : min))
    : undefined;
  return suppliers.find((s) => s.preferred) ?? cheapest ?? suppliers[0];
}

function supplierLabel(s: InventorySupplier, unit: string) {
  return s.price != null ? `${s.name} · $${s.price.toFixed(2)}/${unit}` : s.name;
}

function isExpiringSoon(expiryDate: string | null | undefined) {
  if (!expiryDate) return false;
  const diff = parseLocalDate(expiryDate).getTime() - Date.now();
  return diff > 0 && diff < 1000 * 60 * 60 * 24 * 30;
}

function isExpired(expiryDate: string | null | undefined) {
  if (!expiryDate) return false;
  return parseLocalDate(expiryDate).getTime() < Date.now();
}

interface InventoryFormProps {
  form: InventoryFormData;
  setForm: (f: InventoryFormData) => void;
  isEdit?: boolean;
  isPending: boolean;
  onSubmit: (e: React.FormEvent) => void;
  onCancel: () => void;
  unitOptions: string[];
}

interface SupplierEditorProps {
  rows: SupplierFormRow[];
  unit: string;
  onChange: (rows: SupplierFormRow[]) => void;
}

function SupplierEditor({ rows, unit, onChange }: SupplierEditorProps) {
  const update = (i: number, patch: Partial<SupplierFormRow>) =>
    onChange(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  // Starring one supplier clears the others; starring the current one unstars it.
  const togglePreferred = (i: number) =>
    onChange(rows.map((r, j) => ({ ...r, preferred: j === i ? !r.preferred : false })));

  return (
    <div className="col-span-2 space-y-2">
      <label className="text-xs text-muted-foreground block">Suppliers</label>
      {rows.map((r, i) => (
        <div key={i} className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => togglePreferred(i)}
            title={r.preferred ? "Preferred supplier" : "Mark as preferred"}
            className="p-1 rounded text-muted-foreground hover:text-foreground transition-colors"
          >
            <Star className={`w-3.5 h-3.5 ${r.preferred ? "fill-amber-400 text-amber-500" : ""}`} />
          </button>
          <Input placeholder="Supplier" value={r.name} onChange={(e) => update(i, { name: e.target.value })} className="text-sm flex-1 min-w-32" />
          <Input placeholder={`Price/${unit}`} type="number" step="0.01" min="0" value={r.price} onChange={(e) => update(i, { price: e.target.value })} className="text-sm w-28" />
          <Input placeholder="Link (optional)" value={r.url} onChange={(e) => update(i, { url: e.target.value })} className="text-sm flex-1 min-w-32" />
          <button
            type="button"
            onClick={() => onChange(rows.filter((_, j) => j !== i))}
            className="p-1.5 text-muted-foreground hover:text-destructive transition-colors rounded"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" onClick={() => onChange([...rows, emptySupplier()])}>
        <Plus className="w-3.5 h-3.5 mr-1" />Add supplier
      </Button>
    </div>
  );
}

function SupplierSummary({ suppliers, unit }: { suppliers: InventorySupplier[]; unit: string }) {
  const [expanded, setExpanded] = useState(false);
  const shown = displaySupplier(suppliers);
  if (!shown) return null;
  const others = suppliers.length - 1;
  return (
    <>
      <span>{supplierLabel(shown, unit)}</span>
      {others > 0 && (
        <button type="button" onClick={() => setExpanded(!expanded)} className="text-primary hover:underline">
          {expanded ? "Hide" : `+${others} more`}
        </button>
      )}
      {expanded && (
        <ul className="basis-full space-y-0.5 pt-1">
          {suppliers.map((s, i) => (
            <li key={i} className="flex items-center gap-1.5">
              {s.preferred && <Star className="w-3 h-3 fill-amber-400 text-amber-500" />}
              <span>{supplierLabel(s, unit)}</span>
              {s.url && /^https?:\/\//i.test(s.url) && (
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="hover:text-foreground">
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function InventoryForm({ form, setForm, isEdit = false, isPending, onSubmit, onCancel, unitOptions }: InventoryFormProps) {
  const allUnits = unitOptions.includes(form.unit) ? unitOptions : [form.unit, ...unitOptions];
  return (
    <form onSubmit={onSubmit} className="bg-muted/50 rounded-lg p-3 space-y-3 border border-border">
      <div className="grid grid-cols-2 gap-2">
        <Input placeholder="Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="text-sm col-span-2" />
        <div className="flex gap-2">
          <Input placeholder="Amount *" type="number" step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className="text-sm w-24" />
          <Select value={form.unit} onValueChange={(v) => setForm({ ...form, unit: v })}>
            <SelectTrigger className="text-sm h-9 w-24"><SelectValue /></SelectTrigger>
            <SelectContent>{allUnits.map((u) => <SelectItem key={u} value={u}>{u}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v, maltType: "" })}>
          <SelectTrigger className="text-sm h-9"><SelectValue /></SelectTrigger>
          <SelectContent>{INGREDIENT_TYPES.map((t) => <SelectItem key={t} value={t}>{t.replace("_", " ")}</SelectItem>)}</SelectContent>
        </Select>
        {form.type === "malt" && (
          <Select value={form.maltType || ""} onValueChange={(v) => setForm({ ...form, maltType: v })}>
            <SelectTrigger className="text-sm h-9 col-span-2"><SelectValue placeholder="Malt type (LME, DME, All-Grain)" /></SelectTrigger>
            <SelectContent>{MALT_TYPES.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}</SelectContent>
          </Select>
        )}
        {form.type === "hop" && (
          <Input
            type="number" min="0" max="100" step="0.1" inputMode="decimal" className="text-sm col-span-2"
            placeholder="Alpha acid % (from the packet, for IBU)" aria-label="Alpha acid %"
            value={form.alphaAcid} onChange={(e) => setForm({ ...form, alphaAcid: e.target.value })}
          />
        )}
        <div><label className="text-xs text-muted-foreground mb-1 block">Purchased</label><Input type="date" value={form.purchasedDate} onChange={(e) => setForm({ ...form, purchasedDate: e.target.value })} className="text-sm" /></div>
        <div><label className="text-xs text-muted-foreground mb-1 block">Expiry</label><Input type="date" value={form.expiryDate} onChange={(e) => setForm({ ...form, expiryDate: e.target.value })} className="text-sm" /></div>
        <SupplierEditor rows={form.suppliers} unit={form.unit} onChange={(suppliers) => setForm({ ...form, suppliers })} />
        <Input placeholder="Notes (optional)" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="text-sm col-span-2" />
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

export default function Inventory() {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<string | undefined>();
  const [showAdd, setShowAdd] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const { unitOptions, defaultUnit } = useUnitOptions();
  const [form, setForm] = useState(() => emptyForm(defaultUnit));
  const { toast } = useToast();
  const qc = useQueryClient();

  const { data: items, isLoading } = useListInventory({ search, type: typeFilter as any });

  const createMutation = useCreateInventoryItem({
    mutation: {
      onSuccess: () => { qc.invalidateQueries({ queryKey: getListInventoryQueryKey() }); setShowAdd(false); setForm(emptyForm()); toast({ title: "Item added to ingredients" }); },
    },
  });

  const updateMutation = useUpdateInventoryItem({
    mutation: {
      onSuccess: () => { qc.invalidateQueries({ queryKey: getListInventoryQueryKey() }); setEditingId(null); toast({ title: "Item updated" }); },
    },
  });

  const deleteMutation = useDeleteInventoryItem({
    mutation: {
      onSuccess: () => { qc.invalidateQueries({ queryKey: getListInventoryQueryKey() }); toast({ title: "Item removed" }); },
    },
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.amount) return;
    createMutation.mutate({
      data: {
        name: form.name,
        type: form.type as any,
        maltType: (form.type === "malt" && form.maltType) ? form.maltType as any : undefined,
        alphaAcid: alphaAcidField(form.type, form.alphaAcid) ?? undefined,
        amount: Number(form.amount),
        unit: form.unit,
        purchasedDate: form.purchasedDate || undefined,
        expiryDate: form.expiryDate || undefined,
        suppliers: fromSupplierForm(form.suppliers),
        notes: form.notes || undefined,
      },
    });
  };

  const handleUpdate = (id: number) => (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate({
      id,
      data: {
        name: form.name,
        type: form.type as any,
        maltType: (form.type === "malt" && form.maltType) ? form.maltType as any : null,
        alphaAcid: alphaAcidField(form.type, form.alphaAcid),
        amount: Number(form.amount),
        unit: form.unit,
        purchasedDate: textOrNull(form.purchasedDate),
        expiryDate: textOrNull(form.expiryDate),
        suppliers: fromSupplierForm(form.suppliers),
        notes: textOrNull(form.notes),
      },
    });
  };

  const startEdit = (item: any) => {
    setForm({
      name: item.name, type: item.type, maltType: item.maltType ?? "",
      alphaAcid: item.alphaAcid != null ? String(item.alphaAcid) : "",
      amount: String(item.amount), unit: item.unit,
      purchasedDate: item.purchasedDate ?? "", expiryDate: item.expiryDate ?? "",
      suppliers: toSupplierForm(item.suppliers ?? []), notes: item.notes ?? "",
    });
    setEditingId(item.id);
    setShowAdd(false);
  };

  const handleCancel = () => { setShowAdd(false); setEditingId(null); };

  const maltTypeLabel = (v: string | null | undefined) =>
    MALT_TYPES.find((t) => t.value === v)?.label ?? null;

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">Ingredients</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{items?.length ?? 0} items on hand</p>
        </div>
        <Button size="sm" onClick={() => { setShowAdd(true); setEditingId(null); setForm(emptyForm(defaultUnit)); }}>
          <Plus className="w-4 h-4 mr-1.5" />Add Item
        </Button>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <Input className="pl-8 text-sm h-9" placeholder="Search ingredients..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          <FilterChip active={!typeFilter} onClick={() => setTypeFilter(undefined)}>All</FilterChip>
          {INGREDIENT_TYPES.map((t) => (
            <FilterChip key={t} active={typeFilter === t} onClick={() => setTypeFilter(t === typeFilter ? undefined : t)}>
              {t.replace("_", " ")}
            </FilterChip>
          ))}
        </div>
      </div>

      {showAdd && (
        <InventoryForm
          form={form}
          setForm={setForm}
          isPending={createMutation.isPending}
          onSubmit={handleCreate}
          onCancel={handleCancel}
          unitOptions={unitOptions}
        />
      )}

      <div className="space-y-2">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16 rounded-lg" />)
        ) : items && items.length > 0 ? (
          items.map((item) => (
            <div key={item.id}>
              {editingId === item.id ? (
                <InventoryForm
                  form={form}
                  setForm={setForm}
                  isEdit
                  isPending={updateMutation.isPending}
                  onSubmit={handleUpdate(item.id)}
                  onCancel={handleCancel}
                  unitOptions={unitOptions}
                />
              ) : (
                <div className="bg-card border border-card-border rounded-lg px-4 py-3 flex items-center gap-4 hover:border-primary/30 transition-colors group">
                  <div className="p-2 rounded-md bg-muted">
                    <Package className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="text-sm font-semibold text-foreground">{item.name}</span>
                      <span className={`text-xs px-1.5 py-0.5 rounded border font-medium shrink-0 ${INGREDIENT_TYPE_COLORS[item.type]}`}>{item.type.replace("_", " ")}</span>
                      {item.type === "malt" && maltTypeLabel(item.maltType) && (
                        <span className="text-xs px-1.5 py-0.5 rounded border font-medium shrink-0 bg-amber-50 text-amber-700 border-amber-300">
                          {maltTypeLabel(item.maltType)}
                        </span>
                      )}
                      {alphaAcidLabel(item) && (
                        <span className="text-xs px-1.5 py-0.5 rounded border font-medium shrink-0 bg-green-50 text-green-700 border-green-300">
                          {alphaAcidLabel(item)}
                        </span>
                      )}
                      {isExpired(item.expiryDate) && <span className="text-xs text-destructive font-medium">Expired</span>}
                      {!isExpired(item.expiryDate) && isExpiringSoon(item.expiryDate) && <span className="text-xs text-amber-600 font-medium">Expiring soon</span>}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      <span className="font-medium text-foreground">{item.amount} {item.unit}</span>
                      <SupplierSummary suppliers={item.suppliers ?? []} unit={item.unit} />
                      {item.expiryDate && <span>Exp: {parseLocalDate(item.expiryDate).toLocaleDateString("en-US", { month: "short", year: "numeric" })}</span>}
                      {item.notes && <span className="truncate">{item.notes}</span>}
                    </div>
                  </div>
                  <div className="flex gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                    <button onClick={() => startEdit(item)} className="p-1.5 text-muted-foreground hover:text-foreground transition-colors rounded">
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => deleteMutation.mutate({ id: item.id })} className="p-1.5 text-muted-foreground hover:text-destructive transition-colors rounded">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="bg-card border border-card-border rounded-lg py-16 text-center">
            <Package className="w-10 h-10 mx-auto mb-3 text-muted-foreground opacity-30" />
            <p className="text-sm font-medium text-foreground mb-1">No ingredients yet</p>
            <p className="text-xs text-muted-foreground mb-4">Track your malts, hops, yeast, and more</p>
            <Button size="sm" onClick={() => setShowAdd(true)}>
              <Plus className="w-4 h-4 mr-1.5" />Add First Item
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
