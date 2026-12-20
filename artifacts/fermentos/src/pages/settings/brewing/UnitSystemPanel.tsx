import { useQueryClient } from "@tanstack/react-query";
import { useGetUnitSystem, useSetUnitSystem, getGetUnitSystemQueryKey, type UnitSystem } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiErrorMessage } from "@/lib/inventoryShortage";

export function UnitSystemPanel() {
  const { toast } = useToast();
  const qc = useQueryClient();
  // The same query the rest of the app reads, so a change shows up
  // everywhere at once rather than after the cache goes stale.
  const { data, isLoading, isError } = useGetUnitSystem({ query: { queryKey: getGetUnitSystemQueryKey() } });
  const setUnitSystem = useSetUnitSystem({
    mutation: {
      onSuccess: (saved) => {
        qc.setQueryData(getGetUnitSystemQueryKey(), saved);
        qc.invalidateQueries({ queryKey: getGetUnitSystemQueryKey() });
        toast({ title: "Unit system updated" });
      },
      onError: (err: unknown) => {
        toast({ title: "Failed to update", description: apiErrorMessage(err) ?? "Please try again", variant: "destructive" });
      },
    },
  });
  const saving = setUnitSystem.isPending;
  const system = data?.system;

  if (isLoading) return <Skeleton className="h-24 rounded-md" />;
  if (isError) return <p className="text-xs text-destructive">Couldn't load the unit system. Reload the page to try again.</p>;

  const options: Array<{ value: UnitSystem; label: string; desc: string }> = [
    { value: "imperial", label: "Imperial", desc: "lbs, oz, gal, fl oz, tsp, tbsp" },
    { value: "metric",   label: "Metric",   desc: "kg, g, L, mL, tsp, tbsp" },
    { value: "both",     label: "Both",     desc: "All imperial and metric units" },
  ];

  return (
    <div className="space-y-2">
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          disabled={saving}
          onClick={() => setUnitSystem.mutate({ data: { system: opt.value } })}
          className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-md border text-left transition-colors ${
            system === opt.value
              ? "border-primary bg-primary/5 text-foreground"
              : "border-border bg-background text-foreground hover:border-primary/50"
          } ${saving ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
        >
          <div>
            <div className="text-sm font-medium">{opt.label}</div>
            <div className="text-xs text-muted-foreground">{opt.desc}</div>
          </div>
          <div className={`h-4 w-4 rounded-full border-2 shrink-0 flex items-center justify-center ${system === opt.value ? "border-primary" : "border-muted-foreground/30"}`}>
            {system === opt.value && <div className="h-2 w-2 rounded-full bg-primary" />}
          </div>
        </button>
      ))}
    </div>
  );
}
