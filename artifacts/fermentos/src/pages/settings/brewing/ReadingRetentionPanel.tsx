import { Clock } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useGetReadingRetention,
  useSetReadingRetention,
  getGetReadingRetentionQueryKey,
  type ReadingRetentionBody,
} from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";

const RETENTION_OPTIONS: Array<{ value: number | null; label: string; desc: string }> = [
  { value: null, label: "Forever",  desc: "Never delete readings automatically" },
  { value: 90,   label: "90 days",  desc: "Delete readings older than 3 months" },
  { value: 180,  label: "6 months", desc: "Delete readings older than 6 months" },
  { value: 365,  label: "1 year",   desc: "Delete readings older than 1 year"   },
  { value: 730,  label: "2 years",  desc: "Delete readings older than 2 years"  },
];

const UNASSIGNED_OPTIONS: Array<{ value: number | null; label: string }> = [
  { value: 7,    label: "7 days" },
  { value: 14,   label: "14 days" },
  { value: 30,   label: "30 days" },
  { value: 90,   label: "90 days" },
  { value: null, label: "Forever" },
];

export function ReadingRetentionPanel() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const { data, isLoading } = useGetReadingRetention();
  const save = useSetReadingRetention({
    mutation: {
      onSuccess: (saved) => {
        qc.setQueryData(getGetReadingRetentionQueryKey(), saved);
        toast({ title: "Reading retention updated" });
      },
      onError: (e) => {
        toast({ title: "Failed to update", description: e instanceof Error ? e.message : String(e), variant: "destructive" });
      },
    },
  });

  if (isLoading || !data) return <Skeleton className="h-24 rounded-md" />;

  const update = (body: ReadingRetentionBody) => save.mutate({ data: body });
  const busy = save.isPending;

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="text-sm font-medium text-foreground">Packaged batches</div>
        {RETENTION_OPTIONS.map((opt) => (
          <button
            key={String(opt.value)}
            type="button"
            disabled={busy}
            onClick={() => update({ days: opt.value })}
            className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-md border text-left transition-colors ${
              data.days === opt.value
                ? "border-primary bg-primary/5 text-foreground"
                : "border-border bg-background text-foreground hover:border-primary/50"
            } ${busy ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
          >
            <div>
              <div className="text-sm font-medium">{opt.label}</div>
              <div className="text-xs text-muted-foreground">{opt.desc}</div>
            </div>
            <div className={`h-4 w-4 rounded-full border-2 shrink-0 flex items-center justify-center ${data.days === opt.value ? "border-primary" : "border-muted-foreground/30"}`}>
              {data.days === opt.value && <div className="h-2 w-2 rounded-full bg-primary" />}
            </div>
          </button>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 p-3 rounded-md border border-border bg-background">
        <div className="space-y-0.5 flex-1">
          <div className="text-sm font-medium text-foreground">Sensors not assigned to a brew</div>
          <div className="text-xs text-muted-foreground">
            Readings from a probe or iSpindel that isn't assigned to any batch. Handy for checking battery and signal,
            but they pile up when a sensor stays plugged in between brews.
          </div>
        </div>
        <div className="flex items-center rounded-md border border-border bg-muted/30 overflow-hidden shrink-0 self-start">
          {UNASSIGNED_OPTIONS.map((opt) => (
            <button
              key={String(opt.value)}
              type="button"
              disabled={busy}
              onClick={() => update({ unassignedDays: opt.value })}
              className={`px-2.5 py-1.5 text-xs transition-colors ${
                data.unassignedDays === opt.value
                  ? "bg-primary text-primary-foreground font-medium"
                  : "text-muted-foreground hover:text-foreground"
              } ${busy ? "opacity-50 cursor-not-allowed" : ""}`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-start gap-2 text-xs text-muted-foreground rounded-md border border-dashed border-border p-3">
        <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
        <span>
          Cleanup runs nightly at 3 AM. Readings from active batches are never deleted, and each sensor always keeps
          its most recent reading.
        </span>
      </div>
    </div>
  );
}
