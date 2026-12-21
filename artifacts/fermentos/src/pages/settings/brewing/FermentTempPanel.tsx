import { useQueryClient } from "@tanstack/react-query";
import {
  useGetFermentTempUnit,
  useSetFermentTempUnit,
  getGetFermentTempUnitQueryKey,
  useGetTempAlertReadings,
  useSetTempAlertReadings,
  getGetTempAlertReadingsQueryKey,
  useGetAutoConditioning,
  useSetAutoConditioning,
  getGetAutoConditioningQueryKey,
} from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiErrorMessage } from "@/lib/inventoryShortage";
import { LoadFailed } from "../LoadFailed";

export function FermentTempPanel() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const unitQuery = useGetFermentTempUnit({ query: { queryKey: getGetFermentTempUnitQueryKey() } });
  const countQuery = useGetTempAlertReadings({ query: { queryKey: getGetTempAlertReadingsQueryKey() } });
  const autoQuery = useGetAutoConditioning({ query: { queryKey: getGetAutoConditioningQueryKey() } });
  const unit: "F" | "C" = unitQuery.data?.unit === "C" ? "C" : "F";
  const alertCount = countQuery.data?.count ?? 2;
  const autoConditioning = autoQuery.data?.enabled ?? false;
  const loading = unitQuery.isLoading || countQuery.isLoading || autoQuery.isLoading;

  const failed = (err: unknown) =>
    toast({ title: "Failed to update", description: apiErrorMessage(err) ?? "Please try again", variant: "destructive" });
  const setUnitMutation = useSetFermentTempUnit({
    mutation: {
      onSuccess: () => {
        void qc.invalidateQueries({ queryKey: getGetFermentTempUnitQueryKey() });
        toast({ title: "Temperature unit updated" });
      },
      onError: failed,
    },
  });
  const setCountMutation = useSetTempAlertReadings({
    mutation: {
      onSuccess: () => {
        void qc.invalidateQueries({ queryKey: getGetTempAlertReadingsQueryKey() });
        toast({ title: "Alert threshold updated" });
      },
      onError: failed,
    },
  });
  const setAutoMutation = useSetAutoConditioning({
    mutation: {
      onSuccess: (data) => {
        void qc.invalidateQueries({ queryKey: getGetAutoConditioningQueryKey() });
        toast({ title: data.enabled ? "Auto-conditioning enabled" : "Auto-conditioning disabled" });
      },
      onError: failed,
    },
  });
  const saving = setUnitMutation.isPending || setCountMutation.isPending || setAutoMutation.isPending;

  const handleUnitChange = (next: "F" | "C") => setUnitMutation.mutate({ data: { unit: next } });
  const handleAlertCountChange = (next: number) => setCountMutation.mutate({ data: { count: next } });
  const handleAutoConditioningChange = (next: boolean) => setAutoMutation.mutate({ data: { enabled: next } });

  if (loading) return <Skeleton className="h-24 rounded-md" />;
  if (unitQuery.isError || countQuery.isError || autoQuery.isError) {
    return (
      <LoadFailed
        onRetry={() => {
          void unitQuery.refetch();
          void countQuery.refetch();
          void autoQuery.refetch();
        }}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3 p-3 rounded-md border border-border bg-background">
        <div className="space-y-0.5">
          <div className="text-sm font-medium text-foreground">Temperature Unit</div>
          <div className="text-xs text-muted-foreground">Used for fermentation temperature thresholds and alerts</div>
        </div>
        <div className="flex items-center rounded-md border border-border bg-muted/30 overflow-hidden shrink-0">
          {(["F", "C"] as const).map((u) => (
            <button
              key={u}
              type="button"
              disabled={saving}
              onClick={() => handleUnitChange(u)}
              className={`px-3 py-1.5 text-xs transition-colors ${unit === u ? "bg-primary text-primary-foreground font-medium" : "text-muted-foreground hover:text-foreground"} ${saving ? "opacity-50 cursor-not-allowed" : ""}`}
            >
              °{u}
            </button>
          ))}
        </div>
      </div>
      <div className="flex items-start justify-between gap-3 p-3 rounded-md border border-border bg-background">
        <div className="space-y-0.5 flex-1">
          <div className="text-sm font-medium text-foreground">Temperature Alert Threshold</div>
          <div className="text-xs text-muted-foreground">Number of consecutive out-of-range readings before alerting</div>
        </div>
        <select
          value={alertCount}
          disabled={saving}
          onChange={(e) => handleAlertCountChange(Number(e.target.value))}
          className="text-sm rounded-md border border-input bg-background px-2 py-1.5 shrink-0 disabled:opacity-50"
        >
          {Array.from({ length: 9 }, (_, i) => i + 2).map((n) => (
            <option key={n} value={n}>{n} readings</option>
          ))}
        </select>
      </div>
      <div className="flex items-start justify-between gap-3 p-3 rounded-md border border-border bg-background">
        <div className="space-y-0.5">
          <div id="auto-conditioning-label" className="text-sm font-medium text-foreground">Auto-advance to Conditioning</div>
          <div className="text-xs text-muted-foreground">
            Global default — automatically move fermenting sessions to conditioning once they have attenuated and gravity has been stable for 24+ hours. Checked in the background every 5 minutes; needs an assigned sensor. Can be overridden per-brew.
          </div>
        </div>
        <button
          type="button"
          role="switch"
          aria-labelledby="auto-conditioning-label"
          aria-checked={autoConditioning}
          disabled={saving}
          onClick={() => handleAutoConditioningChange(!autoConditioning)}
          className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors disabled:opacity-50 ${autoConditioning ? "bg-primary" : "bg-input"}`}
        >
          <span className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform ${autoConditioning ? "translate-x-4" : "translate-x-1"}`} />
        </button>
      </div>
    </div>
  );
}
