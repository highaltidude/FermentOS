import { useState, useEffect, useMemo } from "react";
import { Loader2, AlertTriangle } from "lucide-react";
import { useGetTimezone, useSetTimezone, getGetTimezoneQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { getErrorMessage } from "@/lib/utils";

/** This browser's timezone, e.g. America/Denver. */
const browserZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

export function TimezonePanel() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const { data, isLoading } = useGetTimezone({ query: { queryKey: getGetTimezoneQueryKey(), refetchInterval: 60_000 } });
  const [value, setValue] = useState("");
  const zones = useMemo(() => {
    try {
      return Intl.supportedValuesOf("timeZone");
    } catch {
      return [];
    }
  }, []);

  useEffect(() => {
    if (data !== undefined) setValue(data.timezone ?? "");
  }, [data]);

  const setMutation = useSetTimezone({
    mutation: {
      onSuccess: (result) => {
        qc.setQueryData(getGetTimezoneQueryKey(), result);
        toast({ title: "Timezone saved", description: `Server time is now ${result.serverTime} (${result.effective}).` });
      },
      onError: (e: unknown) => {
        toast({ title: "Failed to save timezone", description: getErrorMessage(e), variant: "destructive" });
      },
    },
  });

  const save = (tz: string | null) => setMutation.mutate({ data: { timezone: tz } });

  if (isLoading || !data) return <Skeleton className="h-16 rounded-md" />;

  const mismatch = data.effective !== browserZone;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Input
          className="flex-1"
          list="fermentos-timezones"
          placeholder={`Server's own (${data.serverDefault})`}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && save(value.trim() || null)}
          disabled={setMutation.isPending}
          aria-label="Timezone"
        />
        <datalist id="fermentos-timezones">
          {zones.map((z) => <option key={z} value={z} />)}
        </datalist>
        <Button size="sm" onClick={() => save(value.trim() || null)} disabled={setMutation.isPending}>
          {setMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save"}
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
        <span>
          Server time now: <span className="text-foreground font-medium">{data.serverTime}</span> ({data.effective})
        </span>
        {data.effective !== browserZone && (
          <Button variant="link" size="sm" className="h-auto p-0 text-xs" onClick={() => { setValue(browserZone); save(browserZone); }} disabled={setMutation.isPending}>
            Use this browser's zone ({browserZone})
          </Button>
        )}
      </div>
      {mismatch && (
        <div role="alert" className="flex gap-2 rounded-md border border-amber-500/40 bg-amber-500/10 p-2.5 text-xs text-amber-700 dark:text-amber-300">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            FermentOS is running on {data.effective} time, not this browser's ({browserZone}). Flow time windows and schedules
            follow the server's time, so they'll be off by the difference until you set your timezone here.
          </span>
        </div>
      )}
    </div>
  );
}
