import { Link } from "wouter";
import { type EquipmentProfile } from "@workspace/api-client-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const NONE = "none";

/** A profile's batch size and efficiency as recipe form values. */
export function recipeFieldsFrom(p: EquipmentProfile) {
  return {
    batchSizeGallons: String(Math.round(p.batchSizeGallons * 100) / 100),
    efficiencyPercent: String(p.efficiencyPercent),
  };
}

/**
 * Picks the equipment profile a recipe is built for. Picking one hands the
 * profile back so the form can take its batch size and efficiency.
 */
export function EquipmentProfileSelect({ profiles, value, onPick }: {
  profiles: EquipmentProfile[];
  value: number | null;
  onPick: (profile: EquipmentProfile | null) => void;
}) {
  if (profiles.length === 0) {
    return (
      <p className="text-xs text-muted-foreground py-2">
        No brewhouse profiles yet. <Link href="/equipment" className="underline">Add one on the Equipment page</Link>.
      </p>
    );
  }
  return (
    <Select
      value={value != null ? String(value) : NONE}
      onValueChange={(v) => onPick(v === NONE ? null : profiles.find((p) => String(p.id) === v) ?? null)}
    >
      <SelectTrigger className="text-sm h-9"><SelectValue /></SelectTrigger>
      <SelectContent>
        <SelectItem value={NONE}>None</SelectItem>
        {profiles.map((p) => (
          <SelectItem key={p.id} value={String(p.id)}>{p.name}{p.isDefault ? " (default)" : ""}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
